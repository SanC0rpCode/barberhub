"""Optional SMTP worker for the transactional notification outbox.

Run in a separate terminal after configuring SMTP_HOST and related environment variables:
    python -m app.worker
"""
from __future__ import annotations
import json
import logging
import os
import smtplib
import time
from email.message import EmailMessage
from sqlalchemy import select
from .database import SessionLocal, init_db
from .models import NotificationOutbox, Appointment, Tenant

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("barberhub.worker")


def smtp_is_configured() -> bool:
    return bool(os.getenv("SMTP_HOST") and os.getenv("SMTP_FROM"))


def send_message(item: NotificationOutbox, db) -> None:
    appointment = db.get(Appointment, item.appointment_id)
    tenant = db.get(Tenant, item.tenant_id)
    data = json.loads(item.payload or "{}")
    business_name = tenant.name if tenant else "BarberHub"
    code = data.get("public_code") or (appointment.public_code if appointment else "")
    status_label = data.get("status", "pending")
    subject = f"{business_name}: actualización de tu cita {code}"
    state_words = {"confirmed": "confirmada", "pending": "pendiente de confirmación", "cancelled": "cancelada", "completed": "completada"}
    body = (
        f"Hola,\n\n"
        f"Tenemos una actualización sobre tu reserva en {business_name}.\n"
        f"Código de reserva: {code}\n"
        f"Servicio: {data.get('service') or (appointment.service_name_snapshot if appointment else 'Servicio')}\n"
        f"Estado: {state_words.get(status_label, status_label)}\n\n"
        "Gracias por reservar con BarberHub.\n"
    )
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = os.environ["SMTP_FROM"]
    msg["To"] = item.recipient
    msg.set_content(body)
    host = os.environ["SMTP_HOST"]
    port = int(os.getenv("SMTP_PORT", "587"))
    username = os.getenv("SMTP_USER")
    password = os.getenv("SMTP_PASSWORD")
    timeout = float(os.getenv("SMTP_TIMEOUT", "15"))
    with smtplib.SMTP(host, port, timeout=timeout) as smtp:
        if os.getenv("SMTP_STARTTLS", "1") == "1":
            smtp.starttls()
        if username:
            smtp.login(username, password or "")
        smtp.send_message(msg)


def main() -> None:
    init_db()
    if not smtp_is_configured():
        logger.warning("SMTP no está configurado. El worker permanece inactivo; los eventos seguirán en la outbox.")
    while True:
        if not smtp_is_configured():
            time.sleep(5)
            continue
        db = SessionLocal()
        try:
            item = db.scalar(select(NotificationOutbox).where(
                NotificationOutbox.state == "queued", NotificationOutbox.attempts < 5
            ).order_by(NotificationOutbox.created_at).limit(1))
            if not item:
                time.sleep(2)
                continue
            item.attempts += 1
            try:
                send_message(item, db)
                item.state = "sent"
                item.last_error = ""
                db.commit()
                logger.info("Notification %s sent to %s", item.id, item.recipient)
            except Exception as exc:
                item.last_error = str(exc)[:500]
                if item.attempts >= 5:
                    item.state = "failed"
                db.commit()
                logger.exception("Notification %s attempt %s failed", item.id, item.attempts)
                time.sleep(min(2 ** item.attempts, 30))
        finally:
            db.close()


if __name__ == "__main__":
    main()
