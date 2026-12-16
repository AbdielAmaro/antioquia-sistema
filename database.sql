-- Instituto Bíblico Antioquia - Sistema Académico
-- Base de datos MySQL

CREATE DATABASE IF NOT EXISTS antioquia_sistema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE antioquia_sistema;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('admin','maestro','alumno') NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  matricula VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(40) NULL,
  direccion VARCHAR(255) NULL,
  semestre INT NULL,
  carrera VARCHAR(120) NULL,
  especialidad VARCHAR(120) NULL,
  fecha_ingreso DATE NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_role (role),
  INDEX idx_semestre (semestre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS materias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clave VARCHAR(30) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  semestre INT NOT NULL,
  creditos INT NOT NULL DEFAULT 3,
  maestro_id INT NULL,
  CONSTRAINT fk_materias_maestro FOREIGN KEY (maestro_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_materias_semestre (semestre),
  INDEX idx_materias_maestro (maestro_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS horarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  materia_id INT NOT NULL,
  dia VARCHAR(20) NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  aula VARCHAR(40) NOT NULL,
  semestre INT NOT NULL,
  CONSTRAINT fk_horarios_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE,
  INDEX idx_horarios_materia (materia_id),
  INDEX idx_horarios_semestre (semestre)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rubricas (
  materia_id INT PRIMARY KEY,
  p1 INT NOT NULL DEFAULT 25,
  p2 INT NOT NULL DEFAULT 25,
  trabajos INT NOT NULL DEFAULT 20,
  final INT NOT NULL DEFAULT 30,
  CONSTRAINT fk_rubricas_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS calificaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  alumno_id INT NOT NULL,
  materia_id INT NOT NULL,
  p1 DECIMAL(5,1) NULL,
  p2 DECIMAL(5,1) NULL,
  trabajos DECIMAL(5,1) NULL,
  final DECIMAL(5,1) NULL,
  updated_at DATETIME NULL,
  CONSTRAINT fk_calif_alumno FOREIGN KEY (alumno_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_calif_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_alumno_materia (alumno_id, materia_id),
  INDEX idx_calif_materia (materia_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS anuncios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(160) NOT NULL,
  tipo VARCHAR(30) NOT NULL DEFAULT 'aviso',
  fecha DATE NOT NULL,
  contenido TEXT NOT NULL,
  publicado TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notificaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  alumno_id INT NULL,
  materia_id INT NULL,
  destinatario VARCHAR(120) NOT NULL,
  asunto VARCHAR(200) NOT NULL,
  mensaje TEXT NOT NULL,
  link_kardex VARCHAR(500) NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pending',
  error TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_alumno (alumno_id),
  INDEX idx_notif_materia (materia_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(60) NOT NULL,
  details VARCHAR(1000) NULL,
  ip_address VARCHAR(60) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_user (user_id),
  INDEX idx_audit_action (action)
) ENGINE=InnoDB;

-- NOTA: Los usuarios de demostración se crean con api/install.php
-- (genera contraseñas con password_hash de PHP).
