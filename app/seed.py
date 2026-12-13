from __future__ import annotations
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from .database import SessionLocal
from .models import (
    Appointment, Barber, BarberService, Branch, Membership, Review, Service, Tenant,
    User, WorkingHour,
)
from .security import hash_password

DEMO_PASSWORD = "Demo123!"

TENANT_DATA = [
    {
        "name": "Black Label Barber Club", "slug": "black-label", "tagline": "El detalle hace al caballero.",
        "description": "Barbería contemporánea con técnica clásica, acabados precisos y una experiencia sin prisa.",
        "city": "Ciudad de México", "neighborhood": "Roma Norte", "address": "Colima 145, Roma Norte",
        "phone": "+52 55 5001 2001", "timezone": "America/Mexico_City", "accent": "#c9875a", "rating": 5.0, "review_count": 2,
    },
    {
        "name": "Norte 26", "slug": "norte-26", "tagline": "Tu estilo, bien definido.",
        "description": "Un espacio de barrio con técnica, buena música y cortes diseñados para tu día a día.",
        "city": "Pachuca de Soto", "neighborhood": "Periodistas", "address": "Av. Revolución 26, Periodistas",
        "phone": "+52 771 220 2626", "timezone": "America/Mexico_City", "accent": "#d6a16d", "rating": 5.0, "review_count": 2,
    },
    {
        "name": "La Navaja Social Club", "slug": "la-navaja", "tagline": "Más que un corte, un ritual.",
        "description": "Cortes limpios, barbería tradicional y una comunidad que vuelve por el servicio.",
        "city": "Guadalajara", "neighborhood": "Providencia", "address": "Av. Rubén Darío 318, Providencia",
        "phone": "+52 33 3100 7733", "timezone": "America/Mexico_City", "accent": "#96a88e", "rating": 5.0, "review_count": 2,
    },
]

SERVICE_DATA = [
    ("Corte clásico", "Tijera y máquina, acabado limpio y styling.", 25000, 35, 5, "Corte"),
    ("Fade / degradado", "Degradado a detalle, contornos precisos.", 28000, 45, 5, "Corte"),
    ("Barba premium", "Perfilado, toalla caliente y producto de acabado.", 18000, 25, 5, "Barba"),
    ("Corte + barba", "Un servicio completo para salir renovado.", 39000, 60, 10, "Combo"),
]

BARBER_DATA = {
    "black-label": [
        ("Emilio Vargas", "Master barber", "Fade, tijera, diseño", 8, "EV", "Especialista en degradados limpios y texturas naturales."),
        ("Mateo Cruz", "Senior barber", "Clásico, barba", 6, "MC", "Barbería clásica con acabados contemporáneos."),
        ("Gael Ortiz", "Barber", "Crop, low fade", 4, "GO", "Cortes versátiles pensados para el ritmo diario."),
    ],
    "norte-26": [
        ("Diego Morales", "Barber principal", "Fade, crop, diseño", 7, "DM", "Precisión en degradados y asesoría de estilo sin complicaciones."),
        ("Andrés Ríos", "Senior barber", "Tijera, clásico, barba", 5, "AR", "Fan de la técnica clásica y los detalles bien ejecutados."),
        ("Leo Sánchez", "Barber", "Textura, taper", 3, "LS", "Especializado en cortes actuales y acabados naturales."),
    ],
    "la-navaja": [
        ("Iván Torres", "Barber principal", "Clásico, barba", 9, "IT", "Servicio de barbería tradicional con atención al detalle."),
        ("Nico Herrera", "Senior barber", "Fade, crop", 6, "NH", "Degradados a medida y asesoría de imagen."),
        ("Santi López", "Barber", "Taper, tijera", 4, "SL", "Cortes cómodos de llevar, con buen crecimiento."),
    ],
}


def seed_database() -> None:
    db: Session = SessionLocal()
    try:
        if db.scalar(select(func.count(Tenant.id))) > 0:
            return
        tenant_by_slug: dict[str, Tenant] = {}
        branch_by_tenant: dict[int, Branch] = {}
        for item in TENANT_DATA:
            tenant = Tenant(**{k: v for k, v in item.items() if k not in {"address"}}, auto_confirm=True, active=True)
            db.add(tenant)
            db.flush()
            branch = Branch(tenant_id=tenant.id, name="Sucursal principal", address=item["address"], city=item["city"], timezone=item["timezone"], active=True)
            db.add(branch)
            db.flush()
            tenant_by_slug[tenant.slug] = tenant
            branch_by_tenant[tenant.id] = branch

            services = []
            for name, description, price_cents, duration, buffer, category in SERVICE_DATA:
                price_offset = 0 if tenant.slug == "norte-26" else (2500 if tenant.slug == "black-label" else -1500)
                service = Service(
                    tenant_id=tenant.id,
                    name=name,
                    description=description,
                    price_cents=price_cents + price_offset,
                    duration_minutes=duration,
                    buffer_minutes=buffer,
                    category=category,
                    active=True,
                )
                db.add(service)
                db.flush()
                services.append(service)

            barbers = []
            for index, (name, title, specialties, years, initials, bio) in enumerate(BARBER_DATA[tenant.slug]):
                barber = Barber(
                    tenant_id=tenant.id, branch_id=branch.id, name=name, title=title,
                    specialties=specialties, experience_years=years, initials=initials,
                    bio=bio, active=True,
                )
                db.add(barber)
                db.flush()
                barbers.append(barber)
                # All barbers start with a consistent bookable schedule. A barber-specific
                # working-hours table remains available for later customisation.
                for weekday in range(7):
                    if weekday == 0:  # Monday closed
                        continue
                    end = 16 * 60 if weekday == 6 else 20 * 60
                    db.add(WorkingHour(
                        tenant_id=tenant.id, branch_id=branch.id, barber_id=barber.id,
                        weekday=weekday, start_minute=10 * 60, end_minute=end,
                        break_start_minute=14 * 60 if weekday != 6 else None,
                        break_end_minute=15 * 60 if weekday != 6 else None,
                    ))
                # All barbers can offer the first three services; combo is split for capacity.
                compatible = services if index != 2 else services[:3]
                for service in compatible:
                    db.add(BarberService(tenant_id=tenant.id, barber_id=barber.id, service_id=service.id))

        # Demo accounts are deliberately documented in README; change them before deployment.
        admin = User(name="Administración BarberHub", email="admin@barberhub.mx", password_hash=hash_password(DEMO_PASSWORD), platform_role="platform_admin", active=True)
        owner = User(name="Santiago Demo", email="dueno@norte26.mx", password_hash=hash_password(DEMO_PASSWORD), platform_role=None, active=True)
        barber_user = User(name="Diego Morales", email="barbero@norte26.mx", password_hash=hash_password(DEMO_PASSWORD), platform_role=None, active=True)
        customer = User(name="Alex Cliente", email="cliente@barberhub.mx", password_hash=hash_password(DEMO_PASSWORD), platform_role="customer", active=True)
        db.add_all([admin, owner, barber_user, customer])
        db.flush()
        norte = tenant_by_slug["norte-26"]
        norte_barbers = db.scalars(select(Barber).where(Barber.tenant_id == norte.id).order_by(Barber.id)).all()
        norte_barbers[0].user_id = barber_user.id
        db.add(Membership(user_id=owner.id, tenant_id=norte.id, role="owner", active=True))
        db.add(Membership(user_id=barber_user.id, tenant_id=norte.id, role="barber", barber_id=norte_barbers[0].id, active=True))

        # Seed a compact set of past/upcoming appointments so dashboards are useful on first launch.
        local_tz = ZoneInfo("America/Mexico_City")
        now_local = datetime.now(local_tz)
        today = now_local.date()
        services = db.scalars(select(Service).where(Service.tenant_id == norte.id).order_by(Service.id)).all()
        for idx, (day_offset, hour, minute, barber_index, service_index, customer_name, status) in enumerate([
            (0, 10, 0, 0, 0, "Fernando Ruiz", "completed"),
            (0, 12, 0, 1, 1, "Marco Pérez", "completed"),
            (0, 16, 0, 0, 2, "Julián Ortega", "confirmed"),
            (1, 10, 0, 0, 1, "Daniel López", "confirmed"),
            (1, 11, 0, 1, 0, "Pablo García", "confirmed"),
        ]):
            day = today + timedelta(days=day_offset)
            start = datetime(day.year, day.month, day.day, hour, minute, tzinfo=local_tz)
            service = services[service_index]
            barber = norte_barbers[barber_index]
            end = start + timedelta(minutes=service.duration_minutes)
            occupied_end = end + timedelta(minutes=service.buffer_minutes)
            if idx in (0, 1) and start < now_local:
                status = "completed"
            elif idx == 2 and start < now_local:
                status = "cancelled"
            db.add(Appointment(
                public_code=f"BH-DEMO-{idx+1:03d}", tenant_id=norte.id,
                branch_id=branch_by_tenant[norte.id].id, service_id=service.id,
                barber_id=barber.id, customer_user_id=None,
                customer_name=customer_name, customer_email=f"cliente{idx+1}@example.com",
                customer_phone="+52 771 555 0101", service_name_snapshot=service.name,
                service_price_cents=service.price_cents, duration_snapshot=service.duration_minutes,
                starts_at=start.astimezone(timezone.utc).replace(tzinfo=None),
                ends_at=end.astimezone(timezone.utc).replace(tzinfo=None),
                occupied_end_at=occupied_end.astimezone(timezone.utc).replace(tzinfo=None),
                status=status, notes="", idempotency_key=None,
            ))
        # Give every public storefront a small set of completed, reviewable demo visits.
        for slug in ("black-label", "la-navaja"):
            tenant = tenant_by_slug[slug]
            branch = branch_by_tenant[tenant.id]
            local_tz = ZoneInfo(branch.timezone)
            services = db.query(Service).filter(Service.tenant_id == tenant.id).order_by(Service.id).all()
            barbers = db.query(Barber).filter(Barber.tenant_id == tenant.id).order_by(Barber.id).all()
            for idx, (days_ago, hour, barber_index, service_index, customer_name) in enumerate([
                (3, 11, 0, 0, "Carlos Mendoza"),
                (6, 13, 1, 1, "Roberto Díaz"),
            ]):
                day = today - timedelta(days=days_ago)
                start = datetime(day.year, day.month, day.day, hour, 0, tzinfo=local_tz)
                service = services[service_index]
                barber = barbers[barber_index]
                end = start + timedelta(minutes=service.duration_minutes)
                occupied_end = end + timedelta(minutes=service.buffer_minutes)
                db.add(Appointment(
                    public_code=f"BH-DEMO-{slug[:2].upper()}-{idx+1}", tenant_id=tenant.id,
                    branch_id=branch.id, service_id=service.id, barber_id=barber.id,
                    customer_user_id=None, customer_name=customer_name,
                    customer_email=f"{slug}-{idx+1}@example.com", customer_phone="+52 55 5555 0123",
                    service_name_snapshot=service.name, service_price_cents=service.price_cents,
                    duration_snapshot=service.duration_minutes,
                    starts_at=start.astimezone(timezone.utc).replace(tzinfo=None),
                    ends_at=end.astimezone(timezone.utc).replace(tzinfo=None),
                    occupied_end_at=occupied_end.astimezone(timezone.utc).replace(tzinfo=None),
                    status="completed", notes="", idempotency_key=None,
                ))
        db.flush()
        review_comments = {
            "black-label": ["Me dejaron el degradado justo como lo pedí. Atención y acabado de diez.", "Muy buen ambiente y una barba impecable. Volvería sin pensarlo."],
            "norte-26": ["Buen trato, puntualidad y un corte limpio. Justo lo que buscaba.", "Me ayudaron a elegir un estilo que sí me queda. Excelente servicio."],
            "la-navaja": ["El servicio se siente personal y el acabado quedó muy bien.", "Buena técnica, espacio agradable y cero prisas."],
        }
        for slug, tenant in tenant_by_slug.items():
            completed = db.query(Appointment).filter(Appointment.tenant_id == tenant.id, Appointment.status == "completed").order_by(Appointment.id).limit(2).all()
            ratings = [5, 5]
            for idx, appointment in enumerate(completed):
                db.add(Review(
                    tenant_id=tenant.id, appointment_id=appointment.id,
                    customer_user_id=None, customer_name=appointment.customer_name,
                    rating=ratings[idx], comment=review_comments[slug][idx], verified=True,
                ))
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
