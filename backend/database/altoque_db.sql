DROP TABLE IF EXISTS "CronogramaPago" CASCADE;
DROP TABLE IF EXISTS "Credito" CASCADE;
DROP TABLE IF EXISTS "Promocion" CASCADE;
DROP TABLE IF EXISTS "ProductoFinanciero" CASCADE;
DROP TABLE IF EXISTS "BankConfig" CASCADE;
DROP TABLE IF EXISTS "Cliente" CASCADE;
DROP TABLE IF EXISTS "Vehiculo" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;
DROP TABLE IF EXISTS "EntidadFinanciera" CASCADE;

CREATE TABLE "EntidadFinanciera" (
  id_entidad_financiera VARCHAR(50) PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  theme_color VARCHAR(20) NOT NULL DEFAULT '#0f172a',
  estado VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "User" (
  id_user SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(256) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'client',
  estado_cuenta BOOLEAN NOT NULL DEFAULT TRUE,
  id_entidad_financiera VARCHAR(50),
  suspension_until TIMESTAMP NULL,
  suspension_reason TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_entidad_financiera) REFERENCES "EntidadFinanciera"(id_entidad_financiera)
);

CREATE TABLE "Cliente" (
  id_cliente SERIAL PRIMARY KEY,
  id_user INT NOT NULL,
  tipo_documento VARCHAR(3) NOT NULL,
  numero_documento VARCHAR(20) NOT NULL UNIQUE,
  nombres VARCHAR(80),
  apellidos VARCHAR(80),
  telefono VARCHAR(20),
  ingreso_mensual NUMERIC(14,2),
  correo VARCHAR(100),
  FOREIGN KEY (id_user) REFERENCES "User"(id_user)
);

CREATE TABLE "Vehiculo" (
  id_vehiculo SERIAL PRIMARY KEY,
  marca VARCHAR(50) NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  year_fabricacion VARCHAR(4) NOT NULL,
  precio_venta NUMERIC(14,2) NOT NULL,
  tipo_moneda VARCHAR(10) NOT NULL
);

CREATE TABLE "ProductoFinanciero" (
  id_producto VARCHAR(80) PRIMARY KEY,
  id_entidad_financiera VARCHAR(50) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  tipo_tasa VARCHAR(10) NOT NULL DEFAULT 'TEA',
  tasa_valor NUMERIC(12,4) NOT NULL DEFAULT 0,
  capitalizacion INT NOT NULL DEFAULT 12,
  has_desgravamen BOOLEAN NOT NULL DEFAULT TRUE,
  tasa_desgravamen NUMERIC(12,4) NOT NULL DEFAULT 0,
  has_seguro_vehicular BOOLEAN NOT NULL DEFAULT TRUE,
  seguro_vehicular_pct NUMERIC(12,4) NOT NULL DEFAULT 0,
  has_portes BOOLEAN NOT NULL DEFAULT TRUE,
  portes_valor NUMERIC(14,2) NOT NULL DEFAULT 0,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_entidad_financiera) REFERENCES "EntidadFinanciera"(id_entidad_financiera)
);

CREATE TABLE "Promocion" (
  id_promocion VARCHAR(80) PRIMARY KEY,
  id_producto VARCHAR(80) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  tipo VARCHAR(40) NOT NULL,
  valor NUMERIC(14,4) NOT NULL DEFAULT 0,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_producto) REFERENCES "ProductoFinanciero"(id_producto) ON DELETE CASCADE
);

CREATE TABLE "Credito" (
  id_credito SERIAL PRIMARY KEY,
  id_cliente INT NOT NULL,
  id_user INT NOT NULL,
  id_vehiculo INT NOT NULL,
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  nombre_simulacion VARCHAR(120),
  entidad_financiera VARCHAR(50),
  producto_financiero VARCHAR(80),
  tipo_moneda VARCHAR(10) NOT NULL,
  cuota_inicial NUMERIC(14,2) NOT NULL,
  metodo_pago VARCHAR(30) NOT NULL,
  tipo_tasa VARCHAR(10) NOT NULL,
  capitalizacion VARCHAR(20) NOT NULL DEFAULT 'N/A',
  tasa_valor NUMERIC(12,4) NOT NULL,
  tipo_cambio_aplicado VARCHAR(20) NOT NULL DEFAULT 'N/A',
  plazo_meses INT NOT NULL,
  plazo_gracia_total INT NOT NULL DEFAULT 0,
  plazo_gracia_parcial INT NOT NULL DEFAULT 0,
  cuota_final_inteligente NUMERIC(14,2),
  van NUMERIC(14,2),
  tir NUMERIC(12,4),
  tcea NUMERIC(12,4),
  tasa_desgravamen NUMERIC(12,4),
  seguro_vehicular NUMERIC(14,2),
  portes NUMERIC(14,2),
  FOREIGN KEY (id_cliente) REFERENCES "Cliente"(id_cliente),
  FOREIGN KEY (id_user) REFERENCES "User"(id_user),
  FOREIGN KEY (id_vehiculo) REFERENCES "Vehiculo"(id_vehiculo)
);

CREATE TABLE "CronogramaPago" (
  id_cronograma_pago SERIAL PRIMARY KEY,
  id_credito INT NOT NULL,
  numero_mes INT NOT NULL,
  fecha_vencimiento TIMESTAMP NOT NULL,
  tipo_cuota VARCHAR(20) NOT NULL DEFAULT 'Cuota Normal',
  cuota_mensual NUMERIC(14,2) NOT NULL,
  cuota_base NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  monto_desgravamen NUMERIC(14,2) NOT NULL,
  cargos_fijos NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  pago_residual NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  saldo_inicial_mes NUMERIC(14,2),
  interes_mes NUMERIC(14,2) NOT NULL,
  amortizacion NUMERIC(14,2) NOT NULL,
  saldo_final_mes NUMERIC(14,2) NOT NULL,
  FOREIGN KEY (id_credito) REFERENCES "Credito"(id_credito) ON DELETE CASCADE
);

CREATE TABLE "BankConfig" (
  id_config SERIAL PRIMARY KEY,
  id_user INT NOT NULL UNIQUE,
  nombre_comercial VARCHAR(100),
  color_principal VARCHAR(20) DEFAULT '#e458c6',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES "User"(id_user)
);

INSERT INTO "EntidadFinanciera" (id_entidad_financiera, nombre, theme_color, estado) VALUES
('bcp', 'Banco de Credito del Peru (BCP)', '#ff5a00', 'active'),
('interbank', 'Interbank', '#00b14f', 'active'),
('bbva', 'BBVA', '#072146', 'active');

INSERT INTO "ProductoFinanciero"
(id_producto, id_entidad_financiera, nombre, tipo_tasa, tasa_valor, capitalizacion, has_desgravamen, tasa_desgravamen, has_seguro_vehicular, seguro_vehicular_pct, has_portes, portes_valor, activo)
VALUES
('bcp-vehicular', 'bcp', 'Credito Vehicular BCP', 'TEA', 12.9900, 12, true, 0.0560, true, 0.1000, true, 10.00, true),
('interbank-vehicular-tna', 'interbank', 'Auto Facil (Campana TNA)', 'TNA', 11.5000, 12, true, 0.0500, true, 0.1200, true, 8.50, true),
('interbank-vehicular-tea', 'interbank', 'Auto Facil (Tasa Fija TEA)', 'TEA', 14.5000, 12, true, 0.0500, true, 0.1200, false, 0.00, true),
('bbva-vehicular', 'bbva', 'Credito Vehicular BBVA', 'TEA', 13.9900, 12, true, 0.0450, true, 0.1500, true, 12.00, true);
