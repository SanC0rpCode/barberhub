# BarberHub — MVP web multi-barbería

BarberHub es una aplicación web ejecutable para descubrir barberías, consultar sus escaparates, reservar citas y administrar la operación diaria desde un panel con permisos por rol. Incluye frontend responsive, API REST documentada y persistencia SQL real.

> **Estado:** MVP funcional para revisión técnica, pruebas y piloto controlado. No debe publicarse sin cambiar las cuentas demo, configurar HTTPS y correo, aplicar la migración de producción y completar la revisión operativa y legal descrita más abajo.

## Funcionalidades implementadas

- **Multi-tenant:** escaparates separados por barbería, catálogo, equipo, ubicación, horarios y reseñas verificadas.
- **Reservas:** selección de servicio, barbero, fecha y hora; duración y margen por servicio; verificación final en el servidor; idempotencia opcional y rechazo de empalmes.
- **Agenda:** estados `pending`, `confirmed`, `completed` y `cancelled`; bloqueos de horario y edición de horarios semanales, incluyendo descansos.
- **Administración:** gestión de servicios y precios, perfiles de barberos, asignación de servicios, cuentas opcionales para el personal, galería de imágenes y métricas básicas.
- **Roles:** administrador general, dueño de barbería, barbero y cliente; control de pertenencia y comprobación de permisos en el backend.
- **Seguridad base:** contraseña con PBKDF2-HMAC-SHA256, sesión opaca almacenada como hash, cookie `HttpOnly`, CSRF en operaciones autenticadas de escritura, validación de datos y registro de auditoría.
- **Reseñas:** solo pueden publicarse para una cita completada elegible; las reseñas públicas del demo están ligadas a citas de demostración.
- **Notificaciones:** outbox transaccional y worker SMTP opcional con reintentos.
- **Archivos:** carga de imágenes JPEG, PNG o WebP, con comprobación del formato, dimensiones y límite de tamaño.
- **Pruebas:** suite automatizada para autenticación, aislamiento, reservas simultáneas, roles, reseñas, galería, horarios y creación de barberías.

## Publicar en GitHub y probar desde el navegador

### 1. Crear el repositorio

1. Descarga el ZIP de BarberHub y extráelo. Entra a la carpeta interior `barberhub-mvp`, donde están `README.md`, `requirements.txt` y `app/`.
2. En <https://github.com/new>, crea un repositorio llamado `barberhub`. Para un primer ensayo puedes dejarlo **Private**. No marques la opción de inicializarlo con README, `.gitignore` ni licencia, porque ya vienen en este proyecto.
3. Abre CMD en la carpeta del proyecto. Reemplaza `TU-USUARIO` por tu usuario real de GitHub y ejecuta:

```bat
git --version
git init
git add .
git status --short
git commit -m "Initial commit: BarberHub MVP"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/barberhub.git
git push -u origin main
```

Si `git --version` dice que el comando no existe, instala Git for Windows desde <https://git-scm.com/download/win> y vuelve a abrir CMD. Antes de `git commit`, revisa `git status --short`: no debe mostrar `.env`, `.venv` ni archivos de base de datos. El `.gitignore` de este proyecto los excluye.

### 2. Ejecutar en GitHub Codespaces

1. Entra al repositorio recién creado en GitHub.
2. Pulsa **Code → Codespaces → Create codespace on main**.
3. Espera a que el contenedor termine de instalar `requirements.txt`. La configuración `.devcontainer/` ya prepara el entorno y arranca Uvicorn en el puerto 8000.
4. Abre la pestaña **Ports** si no se abre automáticamente y pulsa el icono de abrir navegador del puerto `8000`.
5. En la aplicación, usa las cuentas demo indicadas abajo. La documentación de la API está en `/docs` y el estado en `/api/health`.

Codespaces tiene cuotas incluidas que dependen del plan; revisa el aviso de facturación al crearlo y detén el Codespace cuando termines. Esta URL sirve para pruebas mientras el Codespace está disponible; no es un despliegue público permanente.

### 3. Comprobación automática en cada cambio

El workflow `.github/workflows/tests.yml` ejecuta las pruebas, valida la sintaxis de JavaScript y compila los módulos Python en cada push a `main` y en cada pull request. Revisa la pestaña **Actions** del repositorio para ver los resultados.

### 4. Seguridad del repositorio

No subas secretos, archivos `.env`, bases de datos locales ni imágenes cargadas por usuarios. Aunque el repositorio sea privado, no guardes contraseñas reales ni tokens en el código. Las cuentas del demo no son seguras para una instancia pública.

## Requisitos

Python 3.11 o posterior. Para la instalación local no se necesita Node ni un servicio externo. SQLite se configura por defecto. Docker es opcional. La dependencia `tzdata` incluida proporciona la base de zonas horarias IANA en Windows; es necesaria para resolver `America/Mexico_City` en entornos donde Python no dispone de esa base en el sistema.

## Ejecutar localmente

### Windows (PowerShell)

```powershell
cd barberhub-mvp
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### macOS / Linux

```bash
cd barberhub-mvp
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Abre <http://127.0.0.1:8000>. La primera ejecución crea `barberhub.db` y carga tres barberías de demostración. La documentación interactiva de la API está en <http://127.0.0.1:8000/docs> y el estado del servicio en <http://127.0.0.1:8000/api/health>.

### Ejecutar con Docker

```bash
docker compose up --build
```

Después abre <http://127.0.0.1:8000>. La base SQLite se conserva en un volumen Docker llamado `barberhub_data`.

## Cuentas de demostración

Todas usan la contraseña `Demo123!`.

| Rol | Usuario | Funciones principales |
|---|---|---|
| Dueño de Norte 26 | `dueno@norte26.mx` | Agenda, servicios, equipo, horarios, galería y bloqueos |
| Barbero de Norte 26 | `barbero@norte26.mx` | Agenda y operaciones permitidas sobre sus citas |
| Cliente demo | `cliente@barberhub.mx` | Consultar/cancelar las reservas asociadas a esa cuenta |
| Administrador general | `admin@barberhub.mx` | Resumen global y creación de barberías |

**Importante:** estas cuentas son solo para desarrollo/demo. No las uses públicamente. La reserva como invitado no queda automáticamente asociada a una cuenta por coincidencia de correo; el flujo de reclamación de una reserva de invitado con verificación de correo no está implementado aún.

## Recorrido sugerido para la demo

1. Abre la página pública y compara las tres barberías de demostración.
2. Entra a un escaparate y reserva un servicio para un barbero y una franja disponible.
3. Intenta reservar la misma franja desde una segunda sesión; el servidor debe impedir el empalme.
4. Inicia sesión como dueño de Norte 26. Confirma o completa una cita, configura un descanso o crea un bloqueo.
5. Edita horarios semanales y servicios. En Equipo, crea un barbero y, opcionalmente, proporciona un correo para generar una cuenta con rol limitado. La contraseña temporal solo se muestra en la respuesta de creación; compártela de forma segura.
6. Carga y elimina una imagen de la galería.
7. Inicia sesión como administrador general y crea una barbería de prueba con su primera sucursal y usuario dueño.
8. Prueba que un usuario de una barbería no pueda administrar recursos de otra.

La guía `GUIA-DEMO.md` incluye un guion de presentación de seis minutos y una lista de comprobación para mostrar el sistema en una reunión.

## Arquitectura implementada

- **Frontend:** HTML semántico, CSS responsive y JavaScript sin compilación adicional.
- **API:** FastAPI, Pydantic y documentación OpenAPI automática.
- **Persistencia local:** SQLAlchemy 2 y SQLite, claves foráneas, WAL y tiempo de espera ante bloqueos.
- **Multi-tenant:** recursos con `tenant_id`; permisos verificados en backend según el rol y la membresía.
- **Reservas:** disponibilidad en servidor, duración y buffer, transacciones e idempotencia. SQLite usa transacciones de escritura que serializan la validación de agenda. Para producción con PostgreSQL existe una migración de restricción GiST de exclusión temporal.
- **Sesiones:** cookie `HttpOnly`, expiración y hash del token de sesión; operaciones autenticadas de escritura protegidas con token CSRF.
- **Auditoría y correo:** log de eventos de negocio y outbox transaccional; worker SMTP opcional, configurado mediante `SMTP_*`.
- **Contenedores:** Dockerfile y Compose con volumen persistente.

## Variables de entorno

Consulta `.env.example`. Por defecto se usa la base de datos `barberhub.db` del directorio del proyecto. Para definir una ruta alternativa o una base PostgreSQL, configura `BARBERHUB_DATABASE_URL`. En un despliegue HTTPS establece `BARBERHUB_SECURE_COOKIE=1`.

## Pruebas automatizadas

Instala las dependencias y ejecuta:

```bash
pytest -q
node --check static/app.js
python -m compileall -q app tests
```

Las pruebas usan una base aislada y cubren los principales flujos del MVP, incluido el rechazo de reservas incompatibles y los límites de rol. La prueba automatizada es una puerta inicial de calidad, no sustituye una auditoría de seguridad, carga y aceptación con usuarios reales.

## Antes de producción

1. Cambia o elimina las credenciales demo y desactiva el seed en la estrategia de despliegue.
2. Usa PostgreSQL administrado con backups y aplica/revisa `migrations/001_postgresql_booking_constraint.sql`; instala el driver de PostgreSQL correspondiente en el entorno de despliegue.
3. Configura HTTPS, `BARBERHUB_SECURE_COOKIE=1`, secretos fuera del repositorio, límites de solicitudes y observabilidad.
4. Configura SMTP, ejecuta el worker de correo como proceso separado y monitoriza la outbox.
5. Completa pruebas de carga, auditoría de seguridad, restauración de backups y revisión de accesibilidad.
6. Define y prueba políticas comerciales de cancelación, reprogramación, expiración de reservas pendientes y no-show.
7. Añade verificación de correo y recuperación de contraseña, reclamación segura de reservas de invitado y MFA para administración antes de habilitar un lanzamiento público amplio.
8. Revisa avisos legales, privacidad, consentimiento, retención de datos y obligaciones aplicables en México.

## Licencia y uso

El proyecto se entrega como base de desarrollo para revisión y adaptación. Confirma los derechos de uso de fotografías, fuentes o contenido externo que se incorpore a una instalación real.
