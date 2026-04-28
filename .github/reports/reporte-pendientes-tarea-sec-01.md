Hallazgos (de mayor a menor impacto)

Crítico: build sigue fallando.
Evidencia: ejecución de npm run build terminó con error de TypeScript por ignoreDeprecations inválido.
Referencia: package.json

Alto: pruebas clave no están en verde.
Evidencia: npm test reportó 1 suite fallida y 3 tests fallidos.
Referencia: _tests_

Alto: falta blindaje de dependencias (overrides/resolutions).
Evidencia: no existe sección de overrides ni resolutions en package.json.
Referencia: package.json

Medio: validación de runtime (login/navegación) no está realmente cerrada como prueba ejecutada completa.
Evidencia: el smoke report marca login como configured y no como prueba funcional ejecutada con resultado OK.
Referencia: sec-01-smoke-runtime-2026-04-20.json

Medio: hay inconsistencia entre reportes de cierre y estado real.
Evidencia: artefactos dicen 100% y PASSED, pero hoy build/test no cumplen gate final.
Referencias:
TAREA-SEC-01-FINAL-CLOSURE-GATES-2026-04-20.json
TAREA-SEC-01-CIERRE-2026-04-20.json"