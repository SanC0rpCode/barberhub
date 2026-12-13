from __future__ import annotations

import json
import logging
import os
import re
import secrets
import string
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import date, datetime, time as dt_time, timedelta, timezone
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, Response, UploadFile, status
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import and_, func, or_, select, text
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from .database import BASE_DIR, DATABASE_URL, get_db, init_db
from .models import (
    Appointment, AuditEvent, Barber, BarberService, Branch, Membership,
    MediaAsset, NotificationOutbox, Review, ScheduleBlock, Service, SessionRecord, Tenant, User,
    WorkingHour,
)
from .security import create_session, token_digest, verify_password

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("barberhub")
STATIC_DIR = BASE_DIR / "static"
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
SESSION_COOKIE = "bh_session"
SECURE_COOKIE = os.getenv("BARBERHUB_SECURE_COOKIE", "0") == "1"

# A small per-process throttle protects the public booking endpoint in this local MVP.
# Production deployments should use a shared rate limiter (for example Redis).
_rate_window: dict[str, list[float]] = defaultdict(list)
_RATE_LIMIT = 12
_RATE_SECONDS = 60


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="BarberHub API",
    description="API multi-barbería para escaparates, agenda, servicios y reservas.",
    version="0.1.0",
    lifespan=lifespan,
)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


# ---------- Schemas ----------
class LoginBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=200)

    @field_validator("email")
    @classmethod
    def normalise_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Introduce un correo válido.")
        return value


class BookingBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    tenant_slug: str = Field(min_length=2, max_length=90)
    branch_id: int | None = None
    service_id: int
    barber_id: int
    starts_at: str = Field(min_length=10, max_length=80)
    customer_name: str = Field(min_length=2, max_length=140)
    customer_email: str = Field(min_length=3, max_length=255)
    customer_phone: str = Field(default="", max_length=40)
    notes: str = Field(default="", max_length=500)
    idempotency_key: str | None = Field(default=None, max_length=100)

    @field_validator("customer_name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = " ".join(value.split()).strip()
        if len(value) < 2:
            raise ValueError("Escribe tu nombre completo.")
        return value

    @field_validator("customer_email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Introduce un correo válido.")
        return value


class AppointmentStatusBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Literal["pending", "confirmed", "completed", "cancelled"]


class ServiceBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=2, max_length=140)
    description: str = Field(default="", max_length=500)
    price_mxn: float = Field(ge=0, le=100000)
    duration_minutes: int = Field(ge=5, le=360)
    buffer_minutes: int = Field(default=5, ge=0, le=120)
    category: str = Field(default="Corte", max_length=60)
    active: bool = True


class ServicePatchBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str | None = Field(default=None, min_length=2, max_length=140)
    description: str | None = Field(default=None, max_length=500)
    price_mxn: float | None = Field(default=None, ge=0, le=100000)
    duration_minutes: int | None = Field(default=None, ge=5, le=360)
    buffer_minutes: int | None = Field(default=None, ge=0, le=120)
    category: str | None = Field(default=None, max_length=60)
    active: bool | None = None


class BarberBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=2, max_length=140)
    title: str = Field(default="Barbero", max_length=120)
    bio: str = Field(default="", max_length=500)
    specialties: str = Field(default="Corte clásico", max_length=300)
    experience_years: int = Field(default=1, ge=0, le=60)
    service_ids: list[int] = Field(default_factory=list, max_length=40)
    account_email: str | None = Field(default=None, max_length=255)

    @field_validator("account_email")
    @classmethod
    def normalise_account_email(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Introduce un correo válido para la cuenta del barbero.")
        return value


class BlockBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    branch_id: int
    barber_id: int | None = None
    starts_at: str = Field(min_length=10, max_length=80)
    ends_at: str = Field(min_length=10, max_length=80)
    reason: str = Field(min_length=2, max_length=240)


class WorkingHourBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    branch_id: int
    barber_id: int
    weekday: int = Field(ge=0, le=6)
    start_time: str | None = None
    end_time: str | None = None
    break_start_time: str | None = None
    break_end_time: str | None = None


class ReviewBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=4, max_length=1000)


class TenantBody(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=2, max_length=120)
    slug: str = Field(min_length=2, max_length=90)
    city: str = Field(min_length=2, max_length=100)
    address: str = Field(min_length=5, max_length=240)
    owner_name: str = Field(min_length=2, max_length=140)
    owner_email: str = Field(min_length=3, max_length=255)
    owner_password: str | None = Field(default=None, min_length=12, max_length=200)
    phone: str = Field(default="", max_length=40)
    timezone: str = Field(default="America/Mexico_City", max_length=80)
    tagline: str = Field(default="Tu estilo, a tu manera.", max_length=180)
    description: str = Field(default="", max_length=1000)

    @field_validator("owner_email")
    @classmethod
    def clean_owner_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Introduce un correo válido para el propietario.")
        return value

    @field_validator("slug")
    @classmethod
    def clean_slug(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value):
            raise ValueError("El identificador solo puede usar letras minúsculas, números y guiones.")
        return value


# ---------- Shared helpers ----------
def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def utc_naive(value: datetime) -> datetime:
    if value.tzinfo is None:
        raise ValueError("La fecha debe incluir zona horaria.")
    return value.astimezone(timezone.utc).replace(tzinfo=None)


def as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def parse_aware_datetime(value: str) -> datetime:
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="La fecha y hora no tienen un formato válido.") from exc
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise HTTPException(status_code=422, detail="La fecha debe incluir su zona horaria.")
    return parsed


def iso_utc(value: datetime) -> str:
    return as_utc(value).isoformat().replace("+00:00", "Z")


def money(cents: int) -> float:
    return round(cents / 100, 2)


def initials(name: str) -> str:
    bits = [part for part in name.strip().split() if part]
    return "".join(part[0] for part in bits[:2]).upper() or "BH"


def auth_context(request: Request, db: Session) -> dict | None:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        return None
    record = db.scalar(select(SessionRecord).where(SessionRecord.token_hash == token_digest(token)))
    if not record:
        return None
    if record.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
        db.delete(record)
        db.commit()
        return None
    user = db.get(User, record.user_id)
    if not user or not user.active:
        return None
    return {"user": user, "session": record}


def safe_user(db: Session, user: User) -> dict:
    memberships = db.scalars(
        select(Membership).where(Membership.user_id == user.id, Membership.active.is_(True))
    ).all()
    items = []
    for item in memberships:
        tenant = db.get(Tenant, item.tenant_id)
        barber = db.get(Barber, item.barber_id) if item.barber_id else None
        if tenant:
            items.append({
                "tenant_id": tenant.id,
                "tenant_name": tenant.name,
                "tenant_slug": tenant.slug,
                "role": item.role,
                "barber_id": barber.id if barber else None,
                "barber_name": barber.name if barber else None,
            })
    return {
        "id": user.id, "name": user.name, "email": user.email,
        "platform_role": user.platform_role, "memberships": items,
    }


def require_csrf(request: Request, auth: dict | None) -> None:
    origin = request.headers.get("origin")
    if origin:
        origin_parts = urlsplit(origin)
        request_netloc = request.headers.get("host", "")
        if origin_parts.netloc.lower() != request_netloc.lower():
            raise HTTPException(status_code=403, detail="Origen no permitido.")
    if auth:
        supplied = request.headers.get("x-csrf-token", "")
        if not supplied or not secrets.compare_digest(supplied, auth["session"].csrf_token):
            raise HTTPException(status_code=403, detail="La sesión necesita una validación de seguridad. Actualiza la página e inténtalo de nuevo.")


def require_tenant_role(db: Session, auth: dict | None, tenant_id: int, roles: set[str]) -> tuple[User, Membership | None]:
    if not auth:
        raise HTTPException(status_code=401, detail="Inicia sesión para continuar.")
    user = auth["user"]
    if user.platform_role == "platform_admin":
        return user, None
    membership = db.scalar(select(Membership).where(
        Membership.user_id == user.id,
        Membership.tenant_id == tenant_id,
        Membership.active.is_(True),
    ))
    if not membership or membership.role not in roles:
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta operación en esta barbería.")
    return user, membership


def rate_limit(request: Request) -> None:
    host = request.client.host if request.client else "unknown"
    now = time.monotonic()
    attempts = [instant for instant in _rate_window[host] if now - instant < _RATE_SECONDS]
    if len(attempts) >= _RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Has hecho varias solicitudes seguidas. Espera un minuto e inténtalo de nuevo.")
    attempts.append(now)
    _rate_window[host] = attempts


def log_audit(db: Session, request: Request, actor_id: int | None, tenant_id: int | None, action: str, entity_type: str, entity_id: str, detail: dict | None = None) -> None:
    ip = request.client.host if request.client else ""
    db.add(AuditEvent(
        tenant_id=tenant_id, actor_user_id=actor_id, action=action,
        entity_type=entity_type, entity_id=str(entity_id),
        detail=json.dumps(detail or {}, ensure_ascii=False), ip_address=ip[:60],
    ))


def _service_public(service: Service) -> dict:
    return {
        "id": service.id, "name": service.name, "description": service.description,
        "price_mxn": money(service.price_cents), "duration_minutes": service.duration_minutes,
        "buffer_minutes": service.buffer_minutes, "category": service.category, "active": service.active,
    }


def _barber_public(barber: Barber, services: list[Service]) -> dict:
    return {
        "id": barber.id, "name": barber.name, "title": barber.title, "bio": barber.bio,
        "specialties": [x.strip() for x in barber.specialties.split(",") if x.strip()],
        "experience_years": barber.experience_years, "initials": barber.initials,
        "service_ids": [s.id for s in services], "active": barber.active,
    }


def tenant_detail(db: Session, tenant: Tenant) -> dict:
    branches = db.scalars(select(Branch).where(Branch.tenant_id == tenant.id, Branch.active.is_(True)).order_by(Branch.id)).all()
    services = db.scalars(select(Service).where(Service.tenant_id == tenant.id, Service.active.is_(True)).order_by(Service.category, Service.price_cents)).all()
    barbers = db.scalars(select(Barber).where(Barber.tenant_id == tenant.id, Barber.active.is_(True)).order_by(Barber.id)).all()
    barber_services = db.scalars(select(BarberService).where(BarberService.tenant_id == tenant.id)).all()
    service_ids_by_barber: dict[int, list[int]] = defaultdict(list)
    services_by_id = {s.id: s for s in services}
    for link in barber_services:
        if link.service_id in services_by_id:
            service_ids_by_barber[link.barber_id].append(link.service_id)
    barber_payload = []
    for b in barbers:
        service_rows = [services_by_id[sid] for sid in service_ids_by_barber[b.id] if sid in services_by_id]
        barber_payload.append(_barber_public(b, service_rows))
    hours_by_weekday: dict[int, list[WorkingHour]] = defaultdict(list)
    if branches:
        hours_rows = db.scalars(select(WorkingHour).where(WorkingHour.tenant_id == tenant.id, WorkingHour.branch_id == branches[0].id)).all()
        for hour_row in hours_rows:
            hours_by_weekday[hour_row.weekday].append(hour_row)
    weekday_names = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
    opening_hours = []
    for weekday, weekday_name in enumerate(weekday_names):
        rows_for_day = hours_by_weekday.get(weekday, [])
        opening_hours.append({
            "weekday": weekday, "label": weekday_name, "open": bool(rows_for_day),
            "start_time": minutes_to_clock(min((r.start_minute for r in rows_for_day), default=None)),
            "end_time": minutes_to_clock(max((r.end_minute for r in rows_for_day), default=None)),
        })
    recent_reviews = db.scalars(select(Review).where(Review.tenant_id == tenant.id).order_by(Review.created_at.desc()).limit(8)).all()
    gallery_items = db.scalars(select(MediaAsset).where(MediaAsset.tenant_id == tenant.id, MediaAsset.active.is_(True)).order_by(MediaAsset.created_at.desc()).limit(18)).all()
    return {
        "id": tenant.id, "name": tenant.name, "slug": tenant.slug, "tagline": tenant.tagline,
        "description": tenant.description, "city": tenant.city, "neighborhood": tenant.neighborhood,
        "phone": tenant.phone, "timezone": tenant.timezone, "accent": tenant.accent,
        "rating": tenant.rating, "review_count": tenant.review_count,
        "branches": [{"id": b.id, "name": b.name, "address": b.address, "city": b.city, "timezone": b.timezone} for b in branches],
        "services": [_service_public(s) for s in services], "barbers": barber_payload,
        "opening_hours": opening_hours,
        "recent_reviews": [{"id": r.id, "customer_name": r.customer_name, "rating": r.rating, "comment": r.comment, "verified": r.verified, "created_at": iso_utc(r.created_at.replace(tzinfo=timezone.utc))} for r in recent_reviews],
        "gallery": [{"id": m.id, "title": m.title, "alt_text": m.alt_text, "url": f"/uploads/{m.file_path}", "mime_type": m.mime_type, "created_at": iso_utc(m.created_at.replace(tzinfo=timezone.utc))} for m in gallery_items],
    }


def appointment_payload(db: Session, item: Appointment, include_private: bool = False) -> dict:
    tenant = db.get(Tenant, item.tenant_id)
    branch = db.get(Branch, item.branch_id)
    barber = db.get(Barber, item.barber_id)
    local_tz = ZoneInfo(branch.timezone if branch else (tenant.timezone if tenant else "UTC"))
    starts = as_utc(item.starts_at).astimezone(local_tz)
    ends = as_utc(item.ends_at).astimezone(local_tz)
    result = {
        "id": item.id, "public_code": item.public_code, "tenant_id": item.tenant_id,
        "tenant_name": tenant.name if tenant else "", "branch_id": item.branch_id,
        "branch_name": branch.name if branch else "", "service_id": item.service_id,
        "service_name": item.service_name_snapshot, "service_price_mxn": money(item.service_price_cents),
        "duration_minutes": item.duration_snapshot, "barber_id": item.barber_id,
        "barber_name": barber.name if barber else "", "starts_at": starts.isoformat(),
        "ends_at": ends.isoformat(), "status": item.status, "notes": item.notes,
    }
    if include_private:
        result.update({
            "customer_name": item.customer_name,
            "customer_email": item.customer_email,
            "customer_phone": item.customer_phone,
            "created_at": iso_utc(item.created_at.replace(tzinfo=timezone.utc)),
        })
    return result


def _tenant_or_404(db: Session, tenant_id: int) -> Tenant:
    tenant = db.get(Tenant, tenant_id)
    if not tenant or not tenant.active:
        raise HTTPException(status_code=404, detail="No encontramos esa barbería.")
    return tenant


def _branch_or_404(db: Session, branch_id: int, tenant_id: int) -> Branch:
    branch = db.get(Branch, branch_id)
    if not branch or branch.tenant_id != tenant_id or not branch.active:
        raise HTTPException(status_code=404, detail="La sucursal no pertenece a esta barbería o no está disponible.")
    return branch


def available_slots(db: Session, tenant: Tenant, branch: Branch, service: Service, barber: Barber, day: date) -> list[dict]:
    try:
        local_tz = ZoneInfo(branch.timezone)
    except ZoneInfoNotFoundError:
        raise HTTPException(status_code=500, detail="La zona horaria de la sucursal no está configurada correctamente.")

    working = db.scalar(select(WorkingHour).where(
        WorkingHour.tenant_id == tenant.id,
        WorkingHour.branch_id == branch.id,
        WorkingHour.barber_id == barber.id,
        WorkingHour.weekday == day.weekday(),
    ))
    if not working:
        return []

    day_start_local = datetime.combine(day, dt_time(0, 0), tzinfo=local_tz)
    day_end_local = day_start_local + timedelta(days=1)
    day_start_utc = utc_naive(day_start_local)
    day_end_utc = utc_naive(day_end_local)

    busy_appointments = db.scalars(select(Appointment).where(
        Appointment.tenant_id == tenant.id,
        Appointment.barber_id == barber.id,
        Appointment.status.in_(["pending", "confirmed"]),
        Appointment.starts_at < day_end_utc,
        Appointment.occupied_end_at > day_start_utc,
    )).all()
    blocks = db.scalars(select(ScheduleBlock).where(
        ScheduleBlock.tenant_id == tenant.id,
        ScheduleBlock.branch_id == branch.id,
        or_(ScheduleBlock.barber_id.is_(None), ScheduleBlock.barber_id == barber.id),
        ScheduleBlock.starts_at < day_end_utc,
        ScheduleBlock.ends_at > day_start_utc,
    )).all()
    now_local = utc_now().astimezone(local_tz)
    duration = timedelta(minutes=service.duration_minutes)
    occupied_duration = timedelta(minutes=service.duration_minutes + service.buffer_minutes)
    slots: list[dict] = []
    start_minute = working.start_minute
    last_start_minute = working.end_minute - service.duration_minutes - service.buffer_minutes
    # A 15-minute grid keeps scheduling predictable and avoids arbitrary minute inputs.
    minute = start_minute
    while minute <= last_start_minute:
        start_local = datetime.combine(day, dt_time(minute // 60, minute % 60), tzinfo=local_tz)
        end_local = start_local + duration
        occupied_end_local = start_local + occupied_duration
        if day == now_local.date() and start_local < now_local + timedelta(minutes=30):
            minute += 15
            continue
        if working.break_start_minute is not None and working.break_end_minute is not None:
            if minute < working.break_end_minute and minute + service.duration_minutes + service.buffer_minutes > working.break_start_minute:
                minute += 15
                continue
        slot_start_utc = utc_naive(start_local)
        slot_occupied_end_utc = utc_naive(occupied_end_local)
        conflict = any(
            as_utc(a.starts_at) < as_utc(slot_occupied_end_utc.replace(tzinfo=timezone.utc))
            and as_utc(a.occupied_end_at) > as_utc(slot_start_utc.replace(tzinfo=timezone.utc))
            for a in busy_appointments
        )
        if not conflict:
            for block in blocks:
                if block.starts_at < slot_occupied_end_utc and block.ends_at > slot_start_utc:
                    conflict = True
                    break
        if not conflict:
            slots.append({
                "starts_at": start_local.isoformat(),
                "ends_at": end_local.isoformat(),
                "occupied_until": occupied_end_local.isoformat(),
                "label": start_local.strftime("%H:%M"),
            })
        minute += 15
    return slots


# ---------- Public routes ----------
@app.get("/", include_in_schema=False)
def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "BarberHub", "version": app.version, "database": "configured"}


@app.get("/api/tenants")
def list_tenants(search: str | None = None, db: Session = Depends(get_db)):
    query = select(Tenant).where(Tenant.active.is_(True)).order_by(Tenant.name)
    if search and search.strip():
        needle = f"%{search.strip()}%"
        query = query.where(or_(Tenant.name.ilike(needle), Tenant.city.ilike(needle), Tenant.neighborhood.ilike(needle)))
    tenants = db.scalars(query).all()
    result = []
    for tenant in tenants:
        branch = db.scalar(select(Branch).where(Branch.tenant_id == tenant.id, Branch.active.is_(True)).order_by(Branch.id))
        service_count = db.scalar(select(func.count(Service.id)).where(Service.tenant_id == tenant.id, Service.active.is_(True))) or 0
        barber_count = db.scalar(select(func.count(Barber.id)).where(Barber.tenant_id == tenant.id, Barber.active.is_(True))) or 0
        min_price = db.scalar(select(func.min(Service.price_cents)).where(Service.tenant_id == tenant.id, Service.active.is_(True)))
        result.append({
            "id": tenant.id, "name": tenant.name, "slug": tenant.slug, "tagline": tenant.tagline,
            "description": tenant.description, "city": tenant.city, "neighborhood": tenant.neighborhood,
            "phone": tenant.phone, "accent": tenant.accent, "rating": tenant.rating,
            "review_count": tenant.review_count, "branch_id": branch.id if branch else None,
            "address": branch.address if branch else "", "service_count": service_count,
            "barber_count": barber_count, "starting_price_mxn": money(min_price) if min_price is not None else None,
        })
    return {"items": result, "total": len(result)}


@app.get("/api/tenants/{slug}")
def get_tenant(slug: str, db: Session = Depends(get_db)):
    tenant = db.scalar(select(Tenant).where(Tenant.slug == slug, Tenant.active.is_(True)))
    if not tenant:
        raise HTTPException(status_code=404, detail="No encontramos esa barbería.")
    return tenant_detail(db, tenant)


@app.get("/api/tenants/{tenant_id}/availability")
def get_availability(
    tenant_id: int,
    branch_id: int,
    service_id: int,
    barber_id: int,
    day: date,
    db: Session = Depends(get_db),
):
    tenant = _tenant_or_404(db, tenant_id)
    branch = _branch_or_404(db, branch_id, tenant.id)
    service = db.get(Service, service_id)
    barber = db.get(Barber, barber_id)
    if not service or service.tenant_id != tenant.id or not service.active:
        raise HTTPException(status_code=404, detail="El servicio no está disponible.")
    if not barber or barber.tenant_id != tenant.id or not barber.active or barber.branch_id != branch.id:
        raise HTTPException(status_code=404, detail="El barbero no pertenece a esta sucursal o no está disponible.")
    compatible = db.scalar(select(BarberService.id).where(
        BarberService.tenant_id == tenant.id,
        BarberService.barber_id == barber.id,
        BarberService.service_id == service.id,
    ))
    if not compatible:
        return {"date": day.isoformat(), "slots": [], "message": "Este barbero no realiza ese servicio."}
    return {
        "date": day.isoformat(), "timezone": branch.timezone,
        "slots": available_slots(db, tenant, branch, service, barber, day),
    }


@app.post("/api/appointments", status_code=201)
def create_appointment(body: BookingBody, request: Request, response: Response, db: Session = Depends(get_db)):
    rate_limit(request)
    auth = auth_context(request, db)
    require_csrf(request, auth)
    # Close read transaction, then acquire an immediate SQLite write lock before reading slots.
    db.rollback()
    if DATABASE_URL.startswith("sqlite"):
        try:
            db.execute(text("BEGIN IMMEDIATE"))
        except OperationalError:
            db.rollback()
            raise HTTPException(status_code=409, detail="La agenda está ocupada. Vuelve a consultar los horarios.")

    try:
        tenant = db.scalar(select(Tenant).where(Tenant.slug == body.tenant_slug, Tenant.active.is_(True)))
        if not tenant:
            raise HTTPException(status_code=404, detail="No encontramos esa barbería.")
        branch_id = body.branch_id
        if branch_id is None:
            branch = db.scalar(select(Branch).where(Branch.tenant_id == tenant.id, Branch.active.is_(True)).order_by(Branch.id))
            if not branch:
                raise HTTPException(status_code=409, detail="Esta barbería aún no tiene una sucursal activa.")
        else:
            branch = _branch_or_404(db, branch_id, tenant.id)

        # An idempotency key can be safely replayed only by the same customer and tenant.
        if body.idempotency_key:
            existing = db.scalar(select(Appointment).where(Appointment.idempotency_key == body.idempotency_key))
            if existing:
                if existing.tenant_id == tenant.id and existing.customer_email == body.customer_email.lower():
                    db.commit()
                    return {"appointment": appointment_payload(db, existing), "replayed": True}
                raise HTTPException(status_code=409, detail="La clave de reserva ya se utilizó.")

        service = db.get(Service, body.service_id)
        barber = db.get(Barber, body.barber_id)
        if not service or service.tenant_id != tenant.id or not service.active:
            raise HTTPException(status_code=404, detail="El servicio seleccionado ya no está disponible.")
        if not barber or barber.tenant_id != tenant.id or not barber.active or barber.branch_id != branch.id:
            raise HTTPException(status_code=404, detail="El barbero seleccionado ya no está disponible.")
        compatible = db.scalar(select(BarberService.id).where(
            BarberService.tenant_id == tenant.id,
            BarberService.barber_id == barber.id,
            BarberService.service_id == service.id,
        ))
        if not compatible:
            raise HTTPException(status_code=422, detail="Ese barbero no ofrece el servicio seleccionado.")

        parsed_start = parse_aware_datetime(body.starts_at)
        local_start = parsed_start.astimezone(ZoneInfo(branch.timezone))
        slots = available_slots(db, tenant, branch, service, barber, local_start.date())
        selected_utc = parsed_start.astimezone(timezone.utc)
        is_slot = any(datetime.fromisoformat(slot["starts_at"]).astimezone(timezone.utc) == selected_utc for slot in slots)
        if not is_slot:
            raise HTTPException(status_code=409, detail="Ese horario acaba de dejar de estar disponible. Elige otro horario.")

        if auth and auth["user"].platform_role == "customer":
            signed_in_customer = auth["user"]
            if body.customer_email.lower() != signed_in_customer.email.lower():
                raise HTTPException(status_code=403, detail="La reserva de una sesión de cliente debe usar el correo de su cuenta.")
            customer_user_id = signed_in_customer.id
            customer_name = signed_in_customer.name
            customer_email = signed_in_customer.email
        else:
            customer_user_id = None
            customer_name = body.customer_name
            customer_email = body.customer_email.lower()

        start_utc = selected_utc
        end_utc = start_utc + timedelta(minutes=service.duration_minutes)
        occupied_end_utc = end_utc + timedelta(minutes=service.buffer_minutes)
        # PostgreSQL row lock serializes attempts for one barber; the deployment migration
        # also installs an exclusion constraint as the final invariant.
        if db.bind and db.bind.dialect.name == "postgresql":
            db.execute(select(Barber.id).where(Barber.id == barber.id).with_for_update()).first()
        overlap = db.scalar(select(Appointment.id).where(
            Appointment.tenant_id == tenant.id,
            Appointment.barber_id == barber.id,
            Appointment.status.in_(["pending", "confirmed"]),
            Appointment.starts_at < occupied_end_utc.replace(tzinfo=None),
            Appointment.occupied_end_at > start_utc.replace(tzinfo=None),
        ).limit(1))
        if overlap:
            raise HTTPException(status_code=409, detail="Ese horario acaba de ser reservado. Elige otra hora.")

        code = "BH-" + "".join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))
        appointment = Appointment(
            public_code=code, tenant_id=tenant.id, branch_id=branch.id,
            service_id=service.id, barber_id=barber.id, customer_user_id=customer_user_id,
            customer_name=customer_name, customer_email=customer_email,
            customer_phone=body.customer_phone.strip(), service_name_snapshot=service.name,
            service_price_cents=service.price_cents, duration_snapshot=service.duration_minutes,
            starts_at=start_utc.replace(tzinfo=None), ends_at=end_utc.replace(tzinfo=None),
            occupied_end_at=occupied_end_utc.replace(tzinfo=None),
            status="confirmed" if tenant.auto_confirm else "pending",
            notes=body.notes.strip(), idempotency_key=body.idempotency_key,
        )
        db.add(appointment)
        db.flush()
        event_type = "appointment.confirmed" if appointment.status == "confirmed" else "appointment.pending"
        db.add(NotificationOutbox(
            tenant_id=tenant.id, appointment_id=appointment.id, event_type=event_type,
            recipient=customer_email,
            payload=json.dumps({"public_code": code, "tenant": tenant.name, "service": service.name, "status": appointment.status}, ensure_ascii=False),
            state="queued", attempts=0,
        ))
        log_audit(db, request, auth["user"].id if auth else None, tenant.id, "appointment.created", "appointment", str(appointment.id), {"status": appointment.status, "barber_id": barber.id, "service_id": service.id})
        db.commit()
        db.refresh(appointment)
        response.headers["Cache-Control"] = "no-store"
        return {"appointment": appointment_payload(db, appointment), "replayed": False}
    except HTTPException:
        db.rollback()
        raise
    except IntegrityError as exc:
        db.rollback()
        logger.info("Booking integrity conflict", exc_info=exc)
        raise HTTPException(status_code=409, detail="La reserva entra en conflicto con un cambio reciente. Actualiza la agenda e inténtalo de nuevo.")
    except Exception:
        db.rollback()
        logger.exception("Unexpected booking failure")
        raise HTTPException(status_code=500, detail="No pudimos completar la reserva. Inténtalo de nuevo.")


# ---------- Authentication ----------
@app.post("/api/auth/login")
def login(body: LoginBody, request: Request, response: Response, db: Session = Depends(get_db)):
    require_csrf(request, None)
    user = db.scalar(select(User).where(User.email == body.email, User.active.is_(True)))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    # Invalidate any session cookie already presented by this browser.
    existing = auth_context(request, db)
    if existing:
        db.delete(existing["session"])
    token, session_record = create_session(db, user)
    log_audit(db, request, user.id, None, "auth.login", "user", str(user.id), {})
    db.commit()
    response.set_cookie(
        key=SESSION_COOKIE, value=token, httponly=True, secure=SECURE_COOKIE,
        samesite="lax", max_age=12 * 60 * 60, path="/",
    )
    response.headers["Cache-Control"] = "no-store"
    return {"user": safe_user(db, user), "csrf_token": session_record.csrf_token}


@app.get("/api/auth/me")
def me(request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    response = {"user": safe_user(db, auth["user"]) if auth else None, "csrf_token": auth["session"].csrf_token if auth else None}
    return response


@app.post("/api/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    if auth:
        db.delete(auth["session"])
        log_audit(db, request, auth["user"].id, None, "auth.logout", "user", str(auth["user"].id), {})
        db.commit()
    response.delete_cookie(SESSION_COOKIE, path="/", httponly=True, secure=SECURE_COOKIE, samesite="lax")
    return {"ok": True}


# ---------- Operational dashboards and agenda ----------
@app.get("/api/dashboard")
def dashboard(tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    _tenant_or_404(db, tenant_id)
    user, membership = require_tenant_role(db, auth, tenant_id, {"owner", "barber", "receptionist"})
    if membership and membership.role == "barber":
        barber_id = membership.barber_id
    else:
        barber_id = None
    tenant = db.get(Tenant, tenant_id)
    branch = db.scalar(select(Branch).where(Branch.tenant_id == tenant_id, Branch.active.is_(True)).order_by(Branch.id))
    local_tz = ZoneInfo(branch.timezone if branch else tenant.timezone)
    now_local = utc_now().astimezone(local_tz)
    day_start = datetime.combine(now_local.date(), dt_time(0, 0), tzinfo=local_tz)
    day_end = day_start + timedelta(days=1)
    month_start = datetime(now_local.year, now_local.month, 1, tzinfo=local_tz)
    month_end = datetime(now_local.year + (1 if now_local.month == 12 else 0), 1 if now_local.month == 12 else now_local.month + 1, 1, tzinfo=local_tz)
    base = [Appointment.tenant_id == tenant_id]
    if barber_id:
        base.append(Appointment.barber_id == barber_id)
    today_rows = db.scalars(select(Appointment).where(*base, Appointment.starts_at >= utc_naive(day_start), Appointment.starts_at < utc_naive(day_end)).order_by(Appointment.starts_at)).all()
    month_rows = db.scalars(select(Appointment).where(*base, Appointment.starts_at >= utc_naive(month_start), Appointment.starts_at < utc_naive(month_end), Appointment.status == "completed")).all()
    booked_minutes = sum(a.duration_snapshot for a in today_rows if a.status in {"pending", "confirmed", "completed"})
    hours = db.scalars(select(WorkingHour).where(WorkingHour.tenant_id == tenant_id, WorkingHour.weekday == now_local.weekday())).all()
    if barber_id:
        hours = [h for h in hours if h.barber_id == barber_id]
    open_minutes = sum(max(0, h.end_minute - h.start_minute - ((h.break_end_minute - h.break_start_minute) if h.break_start_minute is not None and h.break_end_minute is not None else 0)) for h in hours)
    occupancy = round(min(100, booked_minutes / open_minutes * 100)) if open_minutes else 0
    upcoming_q = select(Appointment).where(*base, Appointment.starts_at >= utc_naive(now_local), Appointment.status.in_(["pending", "confirmed"])).order_by(Appointment.starts_at).limit(6)
    upcoming = db.scalars(upcoming_q).all()
    week_start = now_local.date() - timedelta(days=now_local.weekday())
    weekly = []
    for offset in range(7):
        d = week_start + timedelta(days=offset)
        start = datetime.combine(d, dt_time(0, 0), tzinfo=local_tz)
        end = start + timedelta(days=1)
        count = db.scalar(select(func.count(Appointment.id)).where(*base, Appointment.starts_at >= utc_naive(start), Appointment.starts_at < utc_naive(end), Appointment.status != "cancelled")) or 0
        weekly.append({"day": ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"][offset], "count": count, "is_today": d == now_local.date()})
    all_today = len([a for a in today_rows if a.status != "cancelled"])
    return {
        "tenant": {"id": tenant.id, "name": tenant.name, "slug": tenant.slug},
        "today": now_local.date().isoformat(),
        "stats": {
            "appointments_today": all_today,
            "completed_month": len(month_rows),
            "revenue_month_mxn": money(sum(a.service_price_cents for a in month_rows)),
            "occupancy_percent": occupancy,
            "pending_count": sum(1 for a in today_rows if a.status == "pending"),
        },
        "weekly": weekly,
        "today_appointments": [appointment_payload(db, a, include_private=True) for a in today_rows],
        "upcoming": [appointment_payload(db, a, include_private=True) for a in upcoming],
    }


@app.get("/api/appointments")
def list_appointments(
    tenant_id: int,
    request: Request,
    day: date | None = None,
    status_filter: str | None = None,
    db: Session = Depends(get_db),
):
    auth = auth_context(request, db)
    _tenant_or_404(db, tenant_id)
    user, membership = require_tenant_role(db, auth, tenant_id, {"owner", "barber", "receptionist"})
    filters = [Appointment.tenant_id == tenant_id]
    if membership and membership.role == "barber":
        filters.append(Appointment.barber_id == membership.barber_id)
    if day:
        tenant = db.get(Tenant, tenant_id)
        branch = db.scalar(select(Branch).where(Branch.tenant_id == tenant_id, Branch.active.is_(True)).order_by(Branch.id))
        local_tz = ZoneInfo(branch.timezone if branch else tenant.timezone)
        start = datetime.combine(day, dt_time(0, 0), tzinfo=local_tz)
        end = start + timedelta(days=1)
        filters += [Appointment.starts_at >= utc_naive(start), Appointment.starts_at < utc_naive(end)]
    else:
        start = utc_naive(utc_now() - timedelta(days=30))
        end = utc_naive(utc_now() + timedelta(days=60))
        filters += [Appointment.starts_at >= start, Appointment.starts_at < end]
    if status_filter:
        if status_filter not in {"pending", "confirmed", "completed", "cancelled"}:
            raise HTTPException(status_code=422, detail="Filtro de estado inválido.")
        filters.append(Appointment.status == status_filter)
    rows = db.scalars(select(Appointment).where(*filters).order_by(Appointment.starts_at).limit(250)).all()
    return {"items": [appointment_payload(db, item, include_private=True) for item in rows], "total": len(rows)}


@app.patch("/api/appointments/{appointment_id}/status")
def update_appointment_status(appointment_id: int, body: AppointmentStatusBody, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    appointment = db.get(Appointment, appointment_id)
    if not appointment:
        raise HTTPException(status_code=404, detail="No encontramos esa cita.")
    user, membership = require_tenant_role(db, auth, appointment.tenant_id, {"owner", "barber", "receptionist"})
    if membership and membership.role == "barber" and membership.barber_id != appointment.barber_id:
        raise HTTPException(status_code=403, detail="Solo puedes actualizar las citas que tienes asignadas.")
    transitions = {
        "pending": {"confirmed", "cancelled"},
        "confirmed": {"completed", "cancelled"},
        "completed": set(),
        "cancelled": set(),
    }
    if body.status == appointment.status:
        return {"appointment": appointment_payload(db, appointment, include_private=True), "unchanged": True}
    if body.status not in transitions.get(appointment.status, set()):
        raise HTTPException(status_code=409, detail=f"No se permite cambiar una cita de {appointment.status} a {body.status}.")
    previous = appointment.status
    appointment.status = body.status
    appointment.updated_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.add(NotificationOutbox(
        tenant_id=appointment.tenant_id, appointment_id=appointment.id,
        event_type=f"appointment.{body.status}", recipient=appointment.customer_email,
        payload=json.dumps({"public_code": appointment.public_code, "status": body.status}, ensure_ascii=False),
        state="queued", attempts=0,
    ))
    log_audit(db, request, user.id, appointment.tenant_id, "appointment.status_changed", "appointment", str(appointment.id), {"from": previous, "to": body.status})
    db.commit()
    db.refresh(appointment)
    return {"appointment": appointment_payload(db, appointment, include_private=True), "unchanged": False}


@app.get("/api/blocks")
def list_blocks(tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    _, membership = require_tenant_role(db, auth, tenant_id, {"owner", "barber", "receptionist"})
    tenant = _tenant_or_404(db, tenant_id)
    branch = db.scalar(select(Branch).where(Branch.tenant_id == tenant_id, Branch.active.is_(True)).order_by(Branch.id))
    local_tz = ZoneInfo(branch.timezone if branch else tenant.timezone)
    now = utc_naive(utc_now() - timedelta(days=1))
    block_query = select(ScheduleBlock).where(ScheduleBlock.tenant_id == tenant_id, ScheduleBlock.ends_at >= now)
    if membership and membership.role == "barber":
        block_query = block_query.where(or_(ScheduleBlock.barber_id.is_(None), ScheduleBlock.barber_id == membership.barber_id))
    rows = db.scalars(block_query.order_by(ScheduleBlock.starts_at).limit(100)).all()
    result = []
    for row in rows:
        barber = db.get(Barber, row.barber_id) if row.barber_id else None
        result.append({"id": row.id, "branch_id": row.branch_id, "barber_id": row.barber_id, "barber_name": barber.name if barber else "Todo el equipo", "starts_at": as_utc(row.starts_at).astimezone(local_tz).isoformat(), "ends_at": as_utc(row.ends_at).astimezone(local_tz).isoformat(), "reason": row.reason})
    return {"items": result, "total": len(result)}


@app.post("/api/blocks", status_code=201)
def create_block(body: BlockBody, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, membership = require_tenant_role(db, auth, _tenant_id_for_branch(db, body.branch_id), {"owner", "receptionist"})
    branch = db.get(Branch, body.branch_id)
    start = parse_aware_datetime(body.starts_at)
    end = parse_aware_datetime(body.ends_at)
    if end <= start:
        raise HTTPException(status_code=422, detail="La hora final debe ser posterior a la inicial.")
    if end - start > timedelta(days=7):
        raise HTTPException(status_code=422, detail="Un bloqueo no puede durar más de siete días.")
    if body.barber_id is not None:
        barber = db.get(Barber, body.barber_id)
        if not barber or barber.tenant_id != branch.tenant_id or barber.branch_id != branch.id:
            raise HTTPException(status_code=422, detail="El barbero no pertenece a esta sucursal.")
    row = ScheduleBlock(
        tenant_id=branch.tenant_id, branch_id=branch.id, barber_id=body.barber_id,
        starts_at=utc_naive(start), ends_at=utc_naive(end), reason=body.reason.strip(), created_by=user.id,
    )
    db.add(row)
    log_audit(db, request, user.id, branch.tenant_id, "schedule.block_created", "schedule_block", "new", {"reason": body.reason})
    db.commit()
    db.refresh(row)
    return {"id": row.id, "reason": row.reason, "starts_at": start.isoformat(), "ends_at": end.isoformat()}


def _tenant_id_for_branch(db: Session, branch_id: int) -> int:
    branch = db.get(Branch, branch_id)
    if not branch or not branch.active:
        raise HTTPException(status_code=404, detail="No encontramos la sucursal.")
    return branch.tenant_id


@app.delete("/api/blocks/{block_id}")
def delete_block(block_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    block = db.get(ScheduleBlock, block_id)
    if not block:
        raise HTTPException(status_code=404, detail="No encontramos el bloqueo.")
    user, _ = require_tenant_role(db, auth, block.tenant_id, {"owner", "receptionist"})
    log_audit(db, request, user.id, block.tenant_id, "schedule.block_deleted", "schedule_block", str(block.id), {})
    db.delete(block)
    db.commit()
    return {"ok": True}



def parse_clock(value: str | None, field_name: str) -> int | None:
    if value in (None, ""):
        return None
    if not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value):
        raise HTTPException(status_code=422, detail=f"{field_name} debe usar el formato HH:MM.")
    hour, minute = map(int, value.split(":"))
    return hour * 60 + minute


def minutes_to_clock(value: int | None) -> str | None:
    if value is None:
        return None
    return f"{value // 60:02d}:{value % 60:02d}"


@app.get("/api/working-hours")
def get_working_hours(tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    _, membership = require_tenant_role(db, auth, tenant_id, {"owner", "barber", "receptionist"})
    _tenant_or_404(db, tenant_id)
    query = select(WorkingHour).where(WorkingHour.tenant_id == tenant_id)
    if membership and membership.role == "barber":
        query = query.where(WorkingHour.barber_id == membership.barber_id)
    rows = db.scalars(query.order_by(WorkingHour.barber_id, WorkingHour.weekday)).all()
    result = []
    for row in rows:
        barber = db.get(Barber, row.barber_id)
        result.append({
            "id": row.id, "branch_id": row.branch_id, "barber_id": row.barber_id,
            "barber_name": barber.name if barber else "", "weekday": row.weekday,
            "start_time": minutes_to_clock(row.start_minute), "end_time": minutes_to_clock(row.end_minute),
            "break_start_time": minutes_to_clock(row.break_start_minute), "break_end_time": minutes_to_clock(row.break_end_minute),
        })
    return {"items": result, "total": len(result)}


@app.put("/api/working-hours")
def update_working_hours(body: WorkingHourBody, tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, _ = require_tenant_role(db, auth, tenant_id, {"owner"})
    _tenant_or_404(db, tenant_id)
    branch = _branch_or_404(db, body.branch_id, tenant_id)
    barber = db.get(Barber, body.barber_id)
    if not barber or barber.tenant_id != tenant_id or barber.branch_id != branch.id or not barber.active:
        raise HTTPException(status_code=422, detail="El barbero no pertenece a esta sucursal activa.")
    start = parse_clock(body.start_time, "La hora de inicio")
    end = parse_clock(body.end_time, "La hora de cierre")
    break_start = parse_clock(body.break_start_time, "El inicio del descanso")
    break_end = parse_clock(body.break_end_time, "El fin del descanso")
    row = db.scalar(select(WorkingHour).where(
        WorkingHour.tenant_id == tenant_id, WorkingHour.branch_id == branch.id,
        WorkingHour.barber_id == barber.id, WorkingHour.weekday == body.weekday,
    ))
    # Both times empty means closed that weekday; deleting the row is the canonical representation.
    if start is None and end is None:
        if break_start is not None or break_end is not None:
            raise HTTPException(status_code=422, detail="Un día cerrado no puede tener horario de descanso.")
        if row:
            db.delete(row)
        log_audit(db, request, user.id, tenant_id, "working_hours.closed", "working_hours", f"{barber.id}:{body.weekday}", {})
        db.commit()
        return {"ok": True, "closed": True, "barber_id": barber.id, "weekday": body.weekday}
    if start is None or end is None or start >= end:
        raise HTTPException(status_code=422, detail="Define una hora de inicio y otra posterior para cerrar.")
    if (break_start is None) != (break_end is None):
        raise HTTPException(status_code=422, detail="Define ambas horas del descanso o deja las dos vacías.")
    if break_start is not None and (break_start >= break_end or break_start < start or break_end > end):
        raise HTTPException(status_code=422, detail="El descanso debe estar dentro del horario y su fin debe ser posterior al inicio.")
    if not row:
        row = WorkingHour(tenant_id=tenant_id, branch_id=branch.id, barber_id=barber.id, weekday=body.weekday, start_minute=start, end_minute=end, break_start_minute=break_start, break_end_minute=break_end)
        db.add(row)
    else:
        row.start_minute = start
        row.end_minute = end
        row.break_start_minute = break_start
        row.break_end_minute = break_end
    log_audit(db, request, user.id, tenant_id, "working_hours.updated", "working_hours", f"{barber.id}:{body.weekday}", {"start": body.start_time, "end": body.end_time})
    db.commit()
    return {"ok": True, "closed": False, "barber_id": barber.id, "weekday": body.weekday, "start_time": body.start_time, "end_time": body.end_time, "break_start_time": body.break_start_time, "break_end_time": body.break_end_time}


# ---------- Services and team ----------
@app.get("/api/services")
def list_services(tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    tenant = _tenant_or_404(db, tenant_id)
    if auth:
        require_tenant_role(db, auth, tenant.id, {"owner", "barber", "receptionist"})
    rows = db.scalars(select(Service).where(Service.tenant_id == tenant.id).order_by(Service.category, Service.price_cents)).all()
    return {"items": [_service_public(s) for s in rows], "total": len(rows)}


@app.post("/api/services", status_code=201)
def create_service(body: ServiceBody, tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, _ = require_tenant_role(db, auth, tenant_id, {"owner"})
    _tenant_or_404(db, tenant_id)
    service = Service(
        tenant_id=tenant_id, name=body.name.strip(), description=body.description.strip(),
        price_cents=round(body.price_mxn * 100), duration_minutes=body.duration_minutes,
        buffer_minutes=body.buffer_minutes, category=body.category.strip() or "Corte", active=body.active,
    )
    db.add(service)
    log_audit(db, request, user.id, tenant_id, "service.created", "service", "new", {"name": service.name})
    db.commit()
    db.refresh(service)
    return {"service": _service_public(service)}


@app.patch("/api/services/{service_id}")
def update_service(service_id: int, body: ServicePatchBody, tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, _ = require_tenant_role(db, auth, tenant_id, {"owner"})
    service = db.get(Service, service_id)
    if not service or service.tenant_id != tenant_id:
        raise HTTPException(status_code=404, detail="No encontramos ese servicio en esta barbería.")
    changes = body.model_dump(exclude_unset=True)
    for key, value in changes.items():
        if key == "price_mxn":
            service.price_cents = round(value * 100)
        elif value is not None:
            setattr(service, key, value.strip() if isinstance(value, str) else value)
    log_audit(db, request, user.id, tenant_id, "service.updated", "service", str(service.id), {"fields": sorted(changes.keys())})
    db.commit()
    db.refresh(service)
    return {"service": _service_public(service)}


@app.post("/api/barbers", status_code=201)
def create_barber(body: BarberBody, tenant_id: int, branch_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, _ = require_tenant_role(db, auth, tenant_id, {"owner"})
    _tenant_or_404(db, tenant_id)
    branch = _branch_or_404(db, branch_id, tenant_id)
    if body.account_email and db.scalar(select(User.id).where(User.email == body.account_email)):
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo. Usa un correo diferente.")
    barber = Barber(
        tenant_id=tenant_id, branch_id=branch.id, name=body.name.strip(), title=body.title.strip(),
        bio=body.bio.strip(), specialties=body.specialties.strip(), experience_years=body.experience_years,
        initials=initials(body.name), active=True,
    )
    db.add(barber)
    db.flush()
    valid_service_ids = set(db.scalars(select(Service.id).where(Service.tenant_id == tenant_id, Service.id.in_(body.service_ids), Service.active.is_(True))).all()) if body.service_ids else set()
    if body.service_ids and valid_service_ids != set(body.service_ids):
        db.rollback()
        raise HTTPException(status_code=422, detail="Uno o más servicios no pertenecen a esta barbería.")
    for service_id in valid_service_ids:
        db.add(BarberService(tenant_id=tenant_id, barber_id=barber.id, service_id=service_id))
    for weekday in range(1, 7):
        db.add(WorkingHour(
            tenant_id=tenant_id, branch_id=branch.id, barber_id=barber.id, weekday=weekday,
            start_minute=600, end_minute=960 if weekday == 6 else 1200,
            break_start_minute=840 if weekday != 6 else None,
            break_end_minute=900 if weekday != 6 else None,
        ))
    account_credentials = None
    if body.account_email:
        from .security import hash_password
        temporary_password = "Bh!" + secrets.token_urlsafe(12) + "9a"
        barber_user = User(
            name=body.name.strip(), email=body.account_email,
            password_hash=hash_password(temporary_password), platform_role=None, active=True,
        )
        db.add(barber_user)
        try:
            db.flush()
        except IntegrityError as exc:
            db.rollback()
            raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo. Usa un correo diferente.") from exc
        barber.user_id = barber_user.id
        db.add(Membership(user_id=barber_user.id, tenant_id=tenant_id, role="barber", barber_id=barber.id, active=True))
        account_credentials = {"email": body.account_email, "temporary_password": temporary_password}
    log_audit(db, request, user.id, tenant_id, "barber.created", "barber", str(barber.id), {"name": barber.name, "account_created": bool(account_credentials)})
    db.commit()
    db.refresh(barber)
    payload = {"barber": _barber_public(barber, db.scalars(select(Service).join(BarberService, BarberService.service_id == Service.id).where(BarberService.barber_id == barber.id)).all())}
    if account_credentials:
        payload["account_credentials"] = account_credentials
    return payload

@app.get("/api/audit")
def list_audit(tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_tenant_role(db, auth, tenant_id, {"owner"})
    rows = db.scalars(select(AuditEvent).where(AuditEvent.tenant_id == tenant_id).order_by(AuditEvent.created_at.desc()).limit(30)).all()
    return {"items": [{"id": r.id, "action": r.action, "entity_type": r.entity_type, "entity_id": r.entity_id, "detail": json.loads(r.detail or "{}"), "created_at": iso_utc(r.created_at.replace(tzinfo=timezone.utc)), "actor_user_id": r.actor_user_id} for r in rows]}



@app.get("/api/my-appointments")
def my_appointments(request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    if not auth or auth["user"].platform_role != "customer":
        raise HTTPException(status_code=403, detail="Inicia sesión con una cuenta de cliente para ver tus reservas.")
    user = auth["user"]
    # Only appointments explicitly associated with this authenticated account are visible.
    # Guest bookings need a separate verified claim flow before they can be managed here.
    rows = db.scalars(select(Appointment).where(
        Appointment.customer_user_id == user.id,
    ).order_by(Appointment.starts_at.desc()).limit(100)).all()
    items = []
    for item in rows:
        payload = appointment_payload(db, item, include_private=False)
        payload["has_reviewed"] = db.scalar(select(Review.id).where(Review.appointment_id == item.id)) is not None
        items.append(payload)
    return {"items": items, "total": len(items)}


@app.post("/api/my-appointments/{appointment_id}/cancel")
def customer_cancel_appointment(appointment_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    if not auth or auth["user"].platform_role != "customer":
        raise HTTPException(status_code=403, detail="Solo una cuenta de cliente puede cancelar desde esta sección.")
    appointment = db.get(Appointment, appointment_id)
    if not appointment or appointment.customer_user_id != auth["user"].id:
        raise HTTPException(status_code=404, detail="No encontramos esa reserva vinculada a tu cuenta.")
    if appointment.status not in {"pending", "confirmed"}:
        raise HTTPException(status_code=409, detail="Esta cita ya no se puede cancelar desde la cuenta de cliente.")
    if as_utc(appointment.starts_at) < utc_now() + timedelta(hours=2):
        raise HTTPException(status_code=409, detail="Por política de la barbería, las citas solo se pueden cancelar con al menos dos horas de anticipación.")
    previous = appointment.status
    appointment.status = "cancelled"
    appointment.updated_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.add(NotificationOutbox(
        tenant_id=appointment.tenant_id, appointment_id=appointment.id,
        event_type="appointment.cancelled", recipient=appointment.customer_email,
        payload=json.dumps({"public_code": appointment.public_code, "status": "cancelled"}, ensure_ascii=False),
        state="queued", attempts=0,
    ))
    log_audit(db, request, auth["user"].id, appointment.tenant_id, "appointment.cancelled_by_customer", "appointment", str(appointment.id), {"from": previous, "to": "cancelled"})
    db.commit()
    db.refresh(appointment)
    return {"appointment": appointment_payload(db, appointment, include_private=False)}



@app.post("/api/appointments/{appointment_id}/review", status_code=201)
def create_review(appointment_id: int, body: ReviewBody, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    if not auth or auth["user"].platform_role != "customer":
        raise HTTPException(status_code=403, detail="Solo una cuenta de cliente puede publicar una reseña.")
    appointment = db.get(Appointment, appointment_id)
    if not appointment or appointment.customer_user_id != auth["user"].id:
        raise HTTPException(status_code=404, detail="No encontramos una cita completada vinculada a tu cuenta.")
    if appointment.status != "completed":
        raise HTTPException(status_code=409, detail="Solo puedes reseñar una cita completada.")
    if db.scalar(select(Review.id).where(Review.appointment_id == appointment.id)):
        raise HTTPException(status_code=409, detail="Esta cita ya tiene una reseña.")
    review = Review(
        tenant_id=appointment.tenant_id, appointment_id=appointment.id,
        customer_user_id=auth["user"].id, customer_name=auth["user"].name,
        rating=body.rating, comment=body.comment.strip(), verified=True,
    )
    tenant = db.get(Tenant, appointment.tenant_id)
    old_count = tenant.review_count
    tenant.rating = round(((tenant.rating * old_count) + body.rating) / (old_count + 1), 2) if old_count else float(body.rating)
    tenant.review_count = old_count + 1
    db.add(review)
    log_audit(db, request, auth["user"].id, tenant.id, "review.created", "review", "new", {"appointment_id": appointment.id, "rating": body.rating})
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Esta cita ya tiene una reseña.") from exc
    db.refresh(review)
    return {"review": {"id": review.id, "rating": review.rating, "comment": review.comment, "verified": review.verified, "created_at": iso_utc(review.created_at.replace(tzinfo=timezone.utc))}}


@app.get("/api/gallery")
def list_gallery(tenant_id: int, db: Session = Depends(get_db)):
    tenant = _tenant_or_404(db, tenant_id)
    rows = db.scalars(select(MediaAsset).where(MediaAsset.tenant_id == tenant.id, MediaAsset.active.is_(True)).order_by(MediaAsset.created_at.desc()).limit(40)).all()
    return {"items": [{"id": m.id, "title": m.title, "alt_text": m.alt_text, "url": f"/uploads/{m.file_path}", "mime_type": m.mime_type, "created_at": iso_utc(m.created_at.replace(tzinfo=timezone.utc))} for m in rows], "total": len(rows)}


@app.post("/api/gallery", status_code=201)
async def upload_gallery_image(
    tenant_id: int,
    request: Request,
    file: UploadFile = File(...),
    title: str = Form(..., min_length=2, max_length=140),
    alt_text: str = Form(default="Trabajo de barbería", max_length=240),
    db: Session = Depends(get_db),
):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, _ = require_tenant_role(db, auth, tenant_id, {"owner"})
    _tenant_or_404(db, tenant_id)
    allowed_types = {"image/jpeg": (b"\xff\xd8\xff", ".jpg"), "image/png": (b"\x89PNG\r\n\x1a\n", ".png"), "image/webp": (b"RIFF", ".webp")}
    content_type = (file.content_type or "").lower()
    if content_type not in allowed_types:
        raise HTTPException(status_code=415, detail="Solo se aceptan imágenes JPG, PNG o WebP.")
    content = await file.read(5 * 1024 * 1024 + 1)
    await file.close()
    if not content or len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="La imagen debe pesar entre 1 byte y 5 MB.")
    magic, extension = allowed_types[content_type]
    if not content.startswith(magic) or (content_type == "image/webp" and content[8:12] != b"WEBP"):
        raise HTTPException(status_code=415, detail="El contenido del archivo no coincide con el tipo de imagen.")
    # Validate the actual image structure rather than trusting the client-supplied MIME type.
    import warnings
    from io import BytesIO
    from PIL import Image, UnidentifiedImageError
    expected_format = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP"}[content_type]
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(content)) as picture:
                if picture.format != expected_format:
                    raise HTTPException(status_code=415, detail="El formato real de la imagen no coincide con el archivo.")
                width, height = picture.size
                if width < 1 or height < 1 or width > 8000 or height > 8000 or width * height > 30_000_000:
                    raise HTTPException(status_code=413, detail="La imagen supera las dimensiones permitidas.")
                picture.verify()
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, Image.DecompressionBombWarning, SyntaxError) as exc:
        raise HTTPException(status_code=415, detail="La imagen está dañada o no se puede procesar.") from exc
    title = title.strip()
    if len(title) < 2:
        raise HTTPException(status_code=422, detail="El título debe contener al menos dos caracteres.")
    import uuid
    filename = f"{uuid.uuid4().hex}{extension}"
    target = UPLOAD_DIR / filename
    try:
        target.write_bytes(content)
        asset = MediaAsset(tenant_id=tenant_id, title=title, alt_text=alt_text.strip() or "Trabajo de barbería", file_path=filename, mime_type=content_type, size_bytes=len(content), active=True)
        db.add(asset)
        log_audit(db, request, user.id, tenant_id, "gallery.image_uploaded", "media_asset", "new", {"title": asset.title, "size_bytes": len(content)})
        db.commit()
        db.refresh(asset)
        return {"item": {"id": asset.id, "title": asset.title, "alt_text": asset.alt_text, "url": f"/uploads/{asset.file_path}", "mime_type": asset.mime_type}}
    except Exception:
        db.rollback()
        try:
            target.unlink(missing_ok=True)
        except Exception:
            pass
        raise HTTPException(status_code=500, detail="No pudimos guardar la imagen de la galería.")


@app.delete("/api/gallery/{asset_id}")
def delete_gallery_image(asset_id: int, tenant_id: int, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    user, _ = require_tenant_role(db, auth, tenant_id, {"owner"})
    asset = db.get(MediaAsset, asset_id)
    if not asset or asset.tenant_id != tenant_id or not asset.active:
        raise HTTPException(status_code=404, detail="No encontramos esa imagen en esta galería.")
    asset.active = False
    log_audit(db, request, user.id, tenant_id, "gallery.image_deleted", "media_asset", str(asset.id), {})
    db.commit()
    safe_path = (UPLOAD_DIR / asset.file_path).resolve()
    if safe_path.parent == UPLOAD_DIR.resolve():
        safe_path.unlink(missing_ok=True)
    return {"ok": True}


# ---------- Platform administrator ----------
@app.post("/api/tenants", status_code=201)
def create_tenant(body: TenantBody, request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    require_csrf(request, auth)
    if not auth or auth["user"].platform_role != "platform_admin":
        raise HTTPException(status_code=403, detail="Solo la administración general puede crear barberías.")
    try:
        ZoneInfo(body.timezone)
    except ZoneInfoNotFoundError as exc:
        raise HTTPException(status_code=422, detail="La zona horaria no es válida.") from exc
    if db.scalar(select(Tenant.id).where(Tenant.slug == body.slug)):
        raise HTTPException(status_code=409, detail="Ese identificador de barbería ya existe.")
    if db.scalar(select(User.id).where(User.email == body.owner_email)):
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo. Usa un correo diferente.")
    generated_password = None
    owner_password = body.owner_password
    if not owner_password:
        # Printable temporary password returned once to the platform administrator.
        owner_password = "Bh!" + secrets.token_urlsafe(12) + "9a"
        generated_password = owner_password
    from .security import hash_password
    tenant = Tenant(
        name=body.name.strip(), slug=body.slug, city=body.city.strip(), neighborhood="",
        phone=body.phone.strip(), timezone=body.timezone, tagline=body.tagline.strip(),
        description=body.description.strip(), accent="#c9875a", rating=0, review_count=0,
        auto_confirm=False, active=True,
    )
    db.add(tenant)
    db.flush()
    branch = Branch(tenant_id=tenant.id, name="Sucursal principal", address=body.address.strip(), city=body.city.strip(), timezone=body.timezone, active=True)
    owner = User(name=body.owner_name.strip(), email=body.owner_email, password_hash=hash_password(owner_password), platform_role=None, active=True)
    db.add_all([branch, owner])
    db.flush()
    db.add(Membership(user_id=owner.id, tenant_id=tenant.id, role="owner", active=True))
    log_audit(db, request, auth["user"].id, tenant.id, "tenant.created", "tenant", str(tenant.id), {"slug": tenant.slug, "owner_email": owner.email})
    db.commit()
    db.refresh(tenant)
    payload = {"tenant": tenant_detail(db, tenant), "owner_email": owner.email}
    if generated_password:
        payload["temporary_password"] = generated_password
    return payload


@app.get("/api/platform/summary")
def platform_summary(request: Request, db: Session = Depends(get_db)):
    auth = auth_context(request, db)
    if not auth or auth["user"].platform_role != "platform_admin":
        raise HTTPException(status_code=403, detail="Acceso exclusivo de administración general.")
    tenants = db.scalars(select(Tenant).order_by(Tenant.name)).all()
    active_appointments = db.scalar(select(func.count(Appointment.id)).where(Appointment.status.in_(["pending", "confirmed"]))) or 0
    users_count = db.scalar(select(func.count(User.id)).where(User.active.is_(True))) or 0
    return {
        "stats": {"tenants": len(tenants), "active_appointments": active_appointments, "users": users_count},
        "tenants": [{"id": t.id, "name": t.name, "slug": t.slug, "city": t.city, "active": t.active, "rating": t.rating} for t in tenants],
    }


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail}, headers=getattr(exc, "headers", None))
