# BarberHub — guía de demostración en vivo

Duración sugerida: 6 minutos. Usa solo el entorno demo y datos ficticios.

## Mensaje de apertura (30 segundos)

“BarberHub da a distintas barberías su escaparate digital y una agenda centralizada sin mezclar sus datos. Hoy mostraremos el recorrido real desde la búsqueda hasta la gestión de la cita, incluida la protección contra una reserva duplicada.”

## Guion por etapas

### 1. Descubrimiento y escaparate (45 segundos)
- Abrir la página inicial.
- Mostrar las tres barberías demo.
- Entrar a Black Label y señalar servicios, precios, profesionales, reseñas, galería, ubicación y horarios.

### 2. Reserva del cliente (75 segundos)
- Elegir servicio, barbero, fecha y hora disponible.
- Introducir nombre, correo y teléfono de demostración.
- Confirmar y enseñar el código y estado devueltos por el servidor.
- Abrir otra sesión e intentar tomar la misma franja. El resultado esperado es que se rechace por disponibilidad actualizada.

### 3. Operación del dueño (90 segundos)
- Iniciar sesión como `dueno@norte26.mx` con contraseña `Demo123!`.
- Abrir la agenda y enseñar estados de cita.
- Crear un bloqueo o editar el horario semanal de un barbero.
- Editar un servicio o crear uno nuevo.
- Añadir un perfil de barbero. Opcionalmente indicar su correo para generar una cuenta y mostrar cómo se entregan las credenciales temporales una sola vez.

### 4. Escaparate y reseñas (45 segundos)
- Abrir el área de galería, cargar una imagen de prueba y retirarla.
- Explicar que las reseñas están vinculadas a citas completadas elegibles.

### 5. Aislamiento y administración general (60 segundos)
- Acceder al panel de administración general como `admin@barberhub.mx` con contraseña `Demo123!`.
- Mostrar el resumen global y crear un negocio de prueba, si el entorno está preparado para ello.
- Si se dispone de dos usuarios de prueba, intentar una acción administrativa cruzada y enseñar que el backend la rechaza.

### 6. Cierre (30 segundos)

“Esta versión ya valida los recorridos centrales y es una base funcional para un piloto. El siguiente paso antes de abrirlo comercialmente es completar verificación de correo, recuperación de contraseña, configuración de producción, pruebas de carga y la revisión legal de datos y comunicaciones.”

## Checklist antes de presentar

- [ ] La app responde en `http://127.0.0.1:8000`.
- [ ] La documentación API responde en `/docs`.
- [ ] Se prueban las cuentas demo antes de la reunión.
- [ ] Se revisan fechas y horarios del demo; no se promete disponibilidad en una fecha que no se haya verificado.
- [ ] Las imágenes usadas cuentan con autorización de uso.
- [ ] No hay información personal real en los datos de la presentación.
- [ ] Se presenta toda métrica presembrada como dato ficticio de demostración.
- [ ] Se evita llamar “producción” al entorno local.

## Cuentas demo

| Rol | Correo | Contraseña |
|---|---|---|
| Dueño | `dueno@norte26.mx` | `Demo123!` |
| Barbero | `barbero@norte26.mx` | `Demo123!` |
| Cliente | `cliente@barberhub.mx` | `Demo123!` |
| Administrador de plataforma | `admin@barberhub.mx` | `Demo123!` |

Estas cuentas y contraseñas son públicas dentro de esta demo. No se deben reutilizar ni desplegar tal cual en un entorno accesible desde Internet.
