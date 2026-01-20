# 🚀 COMIENZA AQUÍ - Guía Rápida

## 5 Pasos para Ver la Vista en Acción

### Paso 1️⃣: Asegúrate de que el servidor está corriendo
```bash
npm run dev
```

Debería ver:
```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

### Paso 2️⃣: Abre tu navegador en esta URL
```
http://localhost:3000/organizacion/paseo-del-comercio
```

### Paso 3️⃣: ¡Disfruta la vista!
Verás:
- ✅ Banner con "Paseo del Comercio"
- ✅ Logo circular en el centro
- ✅ Descripción de la organización
- ✅ 3 enlaces de redes sociales
- ✅ Grid 3x3 de tiendas
- ✅ Botones de paginación

### Paso 4️⃣: Prueba la paginación
- Haz clic en "Siguiente" para ver la siguiente página
- Haz clic en los números [2], [3], [4] para saltar páginas
- Haz clic en "Anterior" para volver

### Paso 5️⃣: Prueba en mobile (opcional)
- Abre DevTools (F12)
- Click en "Toggle device toolbar" (o Ctrl+Shift+M)
- Prueba en 375px, 768px

---

## 📍 Otras Organizaciones para Probar

```
http://localhost:3000/organizacion/centro-comercial-norte
```

Esta tiene solo 3 tiendas (1 página)

---

## 📚 Documentación Completa

Si quieres entender cómo funciona:

1. **Para empezar rápido**
   → [REFERENCIA_RAPIDA.md](src/features/organization/REFERENCIA_RAPIDA.md)

2. **Para documentación técnica**
   → [README.md](src/features/organization/README.md)

3. **Para ver ejemplos**
   → [EJEMPLOS.md](src/features/organization/EJEMPLOS.md)

4. **Para probar funcionalidades**
   → [GUIA_PRUEBA.md](src/features/organization/GUIA_PRUEBA.md)

5. **Para ver diagramas**
   → [ESTRUCTURA_VISUAL.js](src/features/organization/ESTRUCTURA_VISUAL.js)

6. **Para resumen visual**
   → [PREVIEW_VISUAL.js](src/features/organization/PREVIEW_VISUAL.js)

---

## 🎯 ¿Qué Puedes Hacer Ahora?

### Opción A: Solo ver y usar (lo más fácil)
✅ Abre la URL en el navegador
✅ Disfruta la vista
✅ ¡Listo!

### Opción B: Entender cómo funciona
✅ Abre [README.md](src/features/organization/README.md)
✅ Lee sobre componentes
✅ Entiende el flujo de datos

### Opción C: Modificar y personalizar
✅ Abre [REFERENCIA_RAPIDA.md](src/features/organization/REFERENCIA_RAPIDA.md)
✅ Copia un ejemplo
✅ Modifica según necesite

### Opción D: Conectar con tu backend
✅ Abre [EJEMPLOS.md](src/features/organization/EJEMPLOS.md)
✅ Ve el ejemplo de API
✅ Reemplaza datos mockeados

---

## 🔧 Cambios Comunes

### Cambiar colores
Edita el archivo `src/features/organization/view/components/StoreCard.jsx`

Busca:
```javascript
background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
```

Cambia a tu color favorito.

### Agregar más tiendas
Edita `src/features/organization/viewmodel/useOrganizationViewModel.js`

Busca `MOCK_STORES` y agrega más tiendas al array.

### Agregar nueva organización
Edita `src/features/organization/viewmodel/useOrganizationViewModel.js`

Agrega a `MOCK_ORGANIZATIONS` y a `MOCK_STORES`

Luego accede vía:
```
http://localhost:3000/organizacion/tu-nueva-organizacion
```

### Cambiar cantidad de tiendas por página
Edita `src/features/organization/viewmodel/useOrganizationViewModel.js`

Busca:
```javascript
const STORES_PER_PAGE = 9; // 3x3 grid
```

Cambia a:
```javascript
const STORES_PER_PAGE = 12; // 4x3 grid
const STORES_PER_PAGE = 6;  // 2x3 grid
const STORES_PER_PAGE = 4;  // 2x2 grid
```

---

## ❓ Preguntas Frecuentes

**P: ¿Por qué no veo las imágenes?**
R: Son URLs de ejemplo. Las imágenes reales irán en la BD.

**P: ¿Cómo cambio el nombre de la organización?**
R: En `MOCK_ORGANIZATIONS`, edita el campo `name`

**P: ¿Cómo agrego redes sociales?**
R: En `socialMedia[]`, agrega objetos con `{ id, name, url, icon }`

**P: ¿Funciona en mobile?**
R: Sí, totalmente responsive

**P: ¿Puedo cambiar el layout?**
R: Sí, editando los estilos en cada componente

**P: ¿Cómo conecto con API?**
R: Ver [EJEMPLOS.md](src/features/organization/EJEMPLOS.md)

---

## 📁 Estructura de Carpetas

```
src/features/organization/
├── viewmodel/
│   └── useOrganizationViewModel.js  ← Datos y lógica
├── view/
│   ├── components/
│   │   ├── OrganizationBanner.jsx   ← Banner visible
│   │   ├── OrganizationLogo.jsx     ← Logo en círculo
│   │   ├── DescriptionSocialSection.jsx ← Info + redes
│   │   ├── StoresGrid.jsx           ← Grid de 9 tiendas
│   │   ├── StoreCard.jsx            ← 1 tienda
│   │   └── Pagination.jsx           ← Botones paginación
│   └── pages/
│       └── OrganizationPage.jsx     ← Todo junto
├── index.js                          ← Exportaciones
└── [Documentación: README.md, etc]

pages/organizacion/
└── [organizacionId].jsx              ← Ruta dinámica
```

---

## ✨ Ejemplos de URLs

```
Inicio
→ http://localhost:3000/

Organización 1
→ http://localhost:3000/organizacion/paseo-del-comercio

Organización 2
→ http://localhost:3000/organizacion/centro-comercial-norte

Error (org no existe)
→ http://localhost:3000/organizacion/no-existe
```

---

## 🎬 Video Mental de lo Que Verás

1. **Página carga** → Ves "🏪 Cargando organización..."
2. **Contenido aparece** → 500ms después
3. **Ves el banner** → Imagen con nombre "Paseo del Comercio"
4. **Logo aparece** → Círculo con logo (superpuesto)
5. **Descripción visible** → Texto sobre la organización
6. **Redes sociales** → 3 cajas clickeables (Facebook, Instagram, WhatsApp)
7. **Grid de tiendas** → 9 tarjetas de tiendas (3x3)
8. **Botones paginación** → Controles para cambiar página

---

## ✅ Checklist de Uso

- [ ] Servidor corriendo (`npm run dev`)
- [ ] Abriste la URL `/organizacion/paseo-del-comercio`
- [ ] Ves el banner con nombre
- [ ] Ves el logo circular
- [ ] Ves la descripción
- [ ] Ves 3 redes sociales
- [ ] Ves 9 tiendas en grid 3x3
- [ ] Ves botones de paginación
- [ ] Haces clic en "Siguiente"
- [ ] Ves diferentes tiendas
- [ ] Haces clic en punto [2]
- [ ] Cambias de página sin problemas
- [ ] Pruebas en mobile
- [ ] Ves todo responsivo

---

## 🎓 Próximo Nivel (Opcional)

Una vez que veas que funciona:

1. **Lee la documentación** - Entiende cómo funciona
2. **Modifica los datos** - Agrega tu propia organización
3. **Personaliza estilos** - Cambia colores
4. **Integra con API** - Conecta tu backend
5. **Agrega más features** - Búsqueda, filtros, favoritos

---

## 💡 Pro Tips

- 💻 Abre DevTools (F12) para ver Console sin errores
- 📱 Usa el device toolbar para probar responsive
- 🎨 Usa los DevTools para inspeccionar elementos
- 🚀 Abre en nueva pestaña mientras editas código
- 🔄 Los cambios se actualizan automáticamente (HMR)

---

## 🚨 Si Algo Sale Mal

### Página no carga
✅ Verifica que el servidor está corriendo (`npm run dev`)
✅ Verifica que la URL es correcta (`/organizacion/paseo-del-comercio`)

### Veo errores en console
✅ Abre DevTools (F12)
✅ Mira si hay errores rojos
✅ Los errores amarillos (warnings) son OK

### Estilos se ven raros
✅ Recarga la página (F5)
✅ Limpia cache (Ctrl+Shift+Del)
✅ Abre en navegador privado

### Las imágenes no cargan
✅ Es normal, son URLs de ejemplo
✅ En producción irán imágenes reales

---

## 📞 Soporte

**Para entender qué se hizo:**
→ [VISTA_ORGANIZACION_COMPLETADA.md](VISTA_ORGANIZACION_COMPLETADA.md)

**Para documentación técnica:**
→ [src/features/organization/README.md](src/features/organization/README.md)

**Para ejemplos de código:**
→ [src/features/organization/REFERENCIA_RAPIDA.md](src/features/organization/REFERENCIA_RAPIDA.md)

**Para casos de prueba:**
→ [src/features/organization/GUIA_PRUEBA.md](src/features/organization/GUIA_PRUEBA.md)

---

## 🎉 Listo Para Empezar

```bash
npm run dev
```

Luego abre:
```
http://localhost:3000/organizacion/paseo-del-comercio
```

¡**Que disfrutes!** 🚀
