BEGIN;

-- =========================================================
-- 1) TIPOS (ENUM)
-- =========================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'plan_frecuencia_enum') THEN
    CREATE TYPE plan_frecuencia_enum AS ENUM ('mensual', 'trimestral', 'semestral', 'anual');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'suscripcion_estado_enum') THEN
    CREATE TYPE suscripcion_estado_enum AS ENUM ('en_prueba', 'activa', 'en_mora', 'cancelada', 'vencida');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pago_estado_enum') THEN
    CREATE TYPE pago_estado_enum AS ENUM ('aceptada', 'rechazada', 'pendiente', 'reembolsada');
  END IF;
END $$;

-- =========================================================
-- 2) TABLA: planes_suscripcion
-- =========================================================
CREATE TABLE IF NOT EXISTS public.planes_suscripcion (
  id                    BIGSERIAL PRIMARY KEY,
  nombre                VARCHAR(80) NOT NULL,
  epayco_id_plan        VARCHAR(120) NOT NULL,
  frecuencia            plan_frecuencia_enum NOT NULL,
  precio                NUMERIC(12,2) NOT NULL CHECK (precio >= 0),
  moneda                VARCHAR(10) NOT NULL DEFAULT 'COP',
  dias_prueba           INTEGER NOT NULL DEFAULT 0 CHECK (dias_prueba >= 0),
  activo                BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_planes_nombre ON public.planes_suscripcion (nombre);
CREATE UNIQUE INDEX IF NOT EXISTS ux_planes_epayco_id_plan ON public.planes_suscripcion (epayco_id_plan);
CREATE INDEX IF NOT EXISTS ix_planes_activo ON public.planes_suscripcion (activo);

-- =========================================================
-- 3) TABLA: clientes_epayco
--    (métodos de pago tokenizados por usuario)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.clientes_epayco (
  id                    BIGSERIAL PRIMARY KEY,
  usuario_id            BIGINT NOT NULL REFERENCES public.usuario(id) ON DELETE CASCADE,
  epayco_customer_id    VARCHAR(120) NOT NULL,
  epayco_token          VARCHAR(255) NOT NULL,
  franquicia            VARCHAR(30),
  ultimos_digitos       VARCHAR(4) CHECK (ultimos_digitos ~ '^[0-9]{4}$'),
  tipo_metodo           VARCHAR(20) NOT NULL DEFAULT 'tarjeta',
  predeterminado        BOOLEAN NOT NULL DEFAULT TRUE,
  activo                BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_clientes_epayco_customer_id ON public.clientes_epayco (epayco_customer_id);
CREATE UNIQUE INDEX IF NOT EXISTS ux_clientes_usuario_token ON public.clientes_epayco (usuario_id, epayco_token);
CREATE INDEX IF NOT EXISTS ix_clientes_usuario ON public.clientes_epayco (usuario_id);
CREATE INDEX IF NOT EXISTS ix_clientes_usuario_predeterminado ON public.clientes_epayco (usuario_id, predeterminado) WHERE activo = TRUE;

-- =========================================================
-- 4) TABLA: suscripciones
--    (fuente de verdad de acceso por usuario)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.suscripciones (
  id                          BIGSERIAL PRIMARY KEY,
  usuario_id                  BIGINT NOT NULL REFERENCES public.usuario(id) ON DELETE CASCADE,
  plan_id                     BIGINT NOT NULL REFERENCES public.planes_suscripcion(id),
  cliente_epayco_id           BIGINT REFERENCES public.clientes_epayco(id) ON DELETE SET NULL,
  epayco_suscripcion_id       VARCHAR(120) NOT NULL,
  estado                      suscripcion_estado_enum NOT NULL DEFAULT 'en_prueba',
  fecha_inicio                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_fin_prueba            TIMESTAMPTZ,
  fecha_proximo_cobro         TIMESTAMPTZ,
  fecha_vencimiento           TIMESTAMPTZ,
  cancelar_al_final_periodo   BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_cancelacion           TIMESTAMPTZ,
  monto_actual                NUMERIC(12,2) CHECK (monto_actual IS NULL OR monto_actual >= 0),
  moneda                      VARCHAR(10) NOT NULL DEFAULT 'COP',
  metadata                    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_suscripciones_epayco_id ON public.suscripciones (epayco_suscripcion_id);
CREATE INDEX IF NOT EXISTS ix_suscripciones_usuario_estado ON public.suscripciones (usuario_id, estado);
CREATE INDEX IF NOT EXISTS ix_suscripciones_proximo_cobro ON public.suscripciones (fecha_proximo_cobro);

-- Solo una suscripción vigente por usuario
CREATE UNIQUE INDEX IF NOT EXISTS ux_suscripcion_vigente_por_usuario
ON public.suscripciones (usuario_id)
WHERE estado IN ('en_prueba', 'activa', 'en_mora');

-- =========================================================
-- 5) TABLA: historial_pagos
-- =========================================================
CREATE TABLE IF NOT EXISTS public.historial_pagos (
  id                    BIGSERIAL PRIMARY KEY,
  suscripcion_id        BIGINT NOT NULL REFERENCES public.suscripciones(id) ON DELETE CASCADE,
  ref_epayco            VARCHAR(120) NOT NULL,
  monto                 NUMERIC(12,2) NOT NULL CHECK (monto >= 0),
  moneda                VARCHAR(10) NOT NULL DEFAULT 'COP',
  estado_transaccion    pago_estado_enum NOT NULL,
  metodo_pago           VARCHAR(30),
  franquicia            VARCHAR(30),
  ultimos_digitos       VARCHAR(4) CHECK (ultimos_digitos IS NULL OR ultimos_digitos ~ '^[0-9]{4}$'),
  fecha_pago            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  periodo_inicio        TIMESTAMPTZ,
  periodo_fin           TIMESTAMPTZ,
  respuesta_raw         JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_historial_ref_epayco ON public.historial_pagos (ref_epayco);
CREATE INDEX IF NOT EXISTS ix_historial_suscripcion_fecha ON public.historial_pagos (suscripcion_id, fecha_pago DESC);

-- =========================================================
-- 6) TABLA: webhook_events (idempotencia + auditoría)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id                    BIGSERIAL PRIMARY KEY,
  event_id_epayco       VARCHAR(150) NOT NULL,
  tipo_evento           VARCHAR(80) NOT NULL,
  epayco_suscripcion_id VARCHAR(120),
  ref_epayco            VARCHAR(120),
  payload               JSONB NOT NULL,
  firma_valida          BOOLEAN,
  procesado             BOOLEAN NOT NULL DEFAULT FALSE,
  procesado_en          TIMESTAMPTZ,
  error_procesamiento   TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_webhook_event_id ON public.webhook_events (event_id_epayco);
CREATE INDEX IF NOT EXISTS ix_webhook_procesado_fecha ON public.webhook_events (procesado, created_at DESC);

-- =========================================================
-- 7) CACHE EN TIENDA (opcional para lecturas rápidas)
--    Ajustar si la tabla no usa id_propietario.
--    IMPORTANTE: la suscripción sigue siendo por USUARIO.
--    Estos campos en tienda son solo cache de visibilidad pública.
-- =========================================================
ALTER TABLE public.tienda
  ADD COLUMN IF NOT EXISTS suscripcion_activa BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.tienda
  ADD COLUMN IF NOT EXISTS fecha_vencimiento_suscripcion TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS ix_tienda_suscripcion_activa ON public.tienda (suscripcion_activa);

-- =========================================================
-- 8) TRIGGER updated_at
-- =========================================================
CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_planes_suscripcion_updated_at') THEN
    CREATE TRIGGER trg_planes_suscripcion_updated_at
    BEFORE UPDATE ON public.planes_suscripcion
    FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_clientes_epayco_updated_at') THEN
    CREATE TRIGGER trg_clientes_epayco_updated_at
    BEFORE UPDATE ON public.clientes_epayco
    FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_suscripciones_updated_at') THEN
    CREATE TRIGGER trg_suscripciones_updated_at
    BEFORE UPDATE ON public.suscripciones
    FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();
  END IF;
END $$;

-- =========================================================
-- 9) SINCRONIZAR TIENDAS DEL USUARIO SEGÚN SUSCRIPCIÓN
-- =========================================================
CREATE OR REPLACE FUNCTION public.fn_recalcular_tiendas_por_usuario(p_usuario_id BIGINT)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  v_activa BOOLEAN;
  v_vencimiento TIMESTAMPTZ;
BEGIN
  SELECT
    EXISTS (
      SELECT 1
      FROM public.suscripciones s
      WHERE s.usuario_id = p_usuario_id
        AND s.estado IN ('en_prueba', 'activa', 'en_mora')
    ),
    MAX(s.fecha_vencimiento)
  INTO v_activa, v_vencimiento
  FROM public.suscripciones s
  WHERE s.usuario_id = p_usuario_id
    AND s.estado IN ('en_prueba', 'activa', 'en_mora');

  UPDATE public.tienda t
  SET
    suscripcion_activa = COALESCE(v_activa, FALSE),
    fecha_vencimiento_suscripcion = v_vencimiento
  WHERE t.id_propietario = p_usuario_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_sync_tienda_suscripcion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.fn_recalcular_tiendas_por_usuario(OLD.usuario_id);
    RETURN OLD;
  END IF;

  PERFORM public.fn_recalcular_tiendas_por_usuario(NEW.usuario_id);
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sync_tienda_suscripcion_aiud') THEN
    CREATE TRIGGER trg_sync_tienda_suscripcion_aiud
    AFTER INSERT OR UPDATE OR DELETE ON public.suscripciones
    FOR EACH ROW EXECUTE FUNCTION public.fn_sync_tienda_suscripcion();
  END IF;
END $$;

COMMIT;
