# Instituto Bíblico Antioquia - Sistema Académico (PHP + MySQL)

Sistema web para gestión académica con 3 roles: **Administrador**, **Maestro** y **Alumno**.

Incluye:
- Login por correo institucional/matrícula y contraseña (hash seguro con PHP `password_hash`)
- Sesiones seguras en servidor (PHP sessions)
- Gestión de alumnos, maestros, materias y horarios
- Captura de calificaciones por rúbrica/porcentajes (suma 100%) y promedio automático
- Kardex/estado académico + descarga/impresión
- Adeudo de materias
- Anuncios públicos y en panel
- Envío de correo al alumno cuando se guardan calificaciones (SMTP)

## Requisitos
- PHP 8.1+ (recomendado 8.2+)
- MySQL/MariaDB
- Extensión PHP `pdo_mysql` habilitada
- Servidor web (Apache/Nginx) o XAMPP/WAMP

## Instalación (local con XAMPP)
1. Copia la carpeta `antioquia-sistema` dentro de `htdocs` (ej: `C:\xampp\htdocs\antioquia-sistema`).
2. Inicia **Apache** y **MySQL** en XAMPP.
3. Edita `api/config.php`:
   - `db.host`, `db.name`, `db.user`, `db.pass`
   - `app_url` (ej. `http://localhost/antioquia-sistema`)
   - Configura `mail` (SMTP) para envío real de correos.
4. Abre en el navegador:
   - `http://localhost/antioquia-sistema/api/install.php`
   Esto crea la base de datos, tablas y datos de demostración.
5. Entra al sistema:
   - `http://localhost/antioquia-sistema/index.html`

## Cuentas demo (creadas por el instalador)
- **Administrador:** `admin@antioquia.edu` / `admin123`
- **Maestro:** `maestro@antioquia.edu` / `maestro123`
- **Alumno:** `A2024-001@antioquia.edu` / `alumno123`

> Cambia las contraseñas inmediatamente después de instalar.

## Configuración de correos (SMTP)
Edita `api/config.php` en la sección `mail`:
- `enabled`: `true`
- `method`: `smtp`
- `from_email`: correo del instituto
- `smtp.host`: servidor SMTP (ej. `smtp.gmail.com`, `smtp.office365.com`, o el de tu hosting)
- `smtp.port`: 587 (TLS) o 465 (SSL)
- `smtp.username` / `smtp.password`: credenciales SMTP
- `smtp.encryption`: `tls` o `ssl`

Cuando el maestro/admin guarda calificaciones y presiona **"Guardar y notificar alumnos por correo"**, el sistema:
- guarda calificaciones en MySQL
- calcula promedio
- envía correo al alumno con enlace a su kardex/estado académico
- registra el resultado en la tabla `notificaciones`

## Seguridad (importante para producción)
Antes de entregarlo al instituto en producción:
- Usa HTTPS (SSL) y pon `security.force_https = true`
- Cambia `security.app_key`
- Cambia todas las contraseñas demo
- Elimina o restringe `api/install.php` después de instalar
- Usa una cuenta MySQL con permisos limitados (no root en producción)
- Configura respaldos automáticos de la base de datos
- Revisa permisos de archivos/carpetas en el servidor

## Modo demo (sin servidor)
Si abres `index.html` directamente (sin PHP/MySQL), el sistema funciona en modo demo con `localStorage` para pruebas de interfaz.  
Para uso real institucional (datos compartidos y seguros) usa la instalación con PHP+MySQL.
