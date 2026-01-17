-- =========================================
-- SCRIPT: Corregir URLs de Contabo
-- =========================================
-- 
-- Este script corrige las URLs de imágenes de plazoletas
-- cambiando el formato incorrecto con "/" por el correcto con ":"
--
-- FORMATO INCORRECTO: .../12552a4c7eec483c95e0775164233023/paseocomercio/...
-- FORMATO CORRECTO:   .../12552a4c7eec483c95e0775164233023:paseocomercio/...
--
-- Fecha: 2026-01-17
-- =========================================

-- Actualizar tabla imagen_plazoleta
UPDATE imagen_plazoleta
SET url_imagen = REPLACE(
  url_imagen,
  '12552a4c7eec483c95e0775164233023/paseocomercio',
  '12552a4c7eec483c95e0775164233023:paseocomercio'
)
WHERE url_imagen LIKE '%12552a4c7eec483c95e0775164233023/paseocomercio%';

-- Verificar los cambios
SELECT 
  id,
  tipo_imagen,
  url_imagen,
  activa
FROM imagen_plazoleta
ORDER BY id_ubicacion, orden;
