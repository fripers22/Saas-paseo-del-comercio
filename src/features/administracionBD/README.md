# 📦 Feature: Administración BD

## Descripción
Módulo de administración de la base de datos empresarial. Incluye vistas para gestionar redes sociales, contactos, productos y plazoletas desde el panel administrativo.

## Estructura
```
administracionBD/
├── domain/                             # ✅ Entidades de dominio
├── application/
│   └── use-cases/                      # ✅ 6 use-cases (Redes Sociales)
├── infrastructure/
│   └── repositories/                   # ✅ Acceso a datos
├── viewmodel/                          # ✅ 1 hook (Redes Sociales)
└── view/
    ├── pages/
    │   ├── GestionarRedesSocialesPage.jsx  # ✅ Refactorizado (Act. #7)
    │   ├── GestionarContactosPage.jsx      # ⏳ Pendiente (Act. #8)
    │   ├── AgregarProductoPage.jsx         # ⏳ Pendiente
    │   └── AgregarPlazoletaPage.jsx        # ⏳ Pendiente
    └── index.js
```

## Estado Arquitectónico

- ✅ **GestionarRedesSocialesPage**: 0 fetch directo (6 → 0 violaciones) ✅
- ⏳ GestionarContactosPage: 6 fetch directos
- ⏳ AgregarProductoPage: 2 fetch directos
- ⏳ AgregarPlazoletaPage: 4 fetch directos

**Progreso:** 1/4 páginas (25%)  
**Total pendiente:** 12 fetch directos

## Use-Cases Implementados (Redes Sociales)

1. `get-all-redes-sociales.use-case.js` - Obtener lista completa
2. `create-red-social.use-case.js` - Crear nueva red social
3. `update-red-social.use-case.js` - Actualizar existente
4. `delete-red-social.use-case.js` - Eliminar red social
5. `upload-icono.use-case.js` - Subir icono con validación
6. `delete-icono.use-case.js` - Eliminar icono de storage

## ViewModels

- `useRedesSocialesViewModel.js` (299L) - Orquesta operaciones de redes sociales

## Características

### GestionarRedesSocialesPage ✅
- ✅ CRUD completo de redes sociales
- ✅ Subida de iconos personalizados a storage
- ✅ Validación de archivos (tipo, tamaño)
- ✅ Preview de imágenes
- ✅ Limpieza automática de storage
- ✅ Invalidación de caché
- ✅ Arquitectura: Clean Architecture + MVVM

### GestionarContactosPage ⏳
- CRUD de contactos empresariales
- Subida de imágenes
- Requiere refactorización

### Otras Páginas ⏳
- AgregarProductoPage: formulario admin de productos
- AgregarPlazoletaPage: gestión de plazoletas

## Uso
```jsx
import { AgregarPlazoletaPage } from '@/features/administracionBD';

// En una ruta de Next.js
export default AgregarPlazoletaPage;
```

## Próximos Pasos

1. **Actividad #8**: Refactorizar GestionarContactosPage
   - Crear 6 use-cases para contactos
   - Crear useContactosViewModel
   - Eliminar 6 fetch directos

2. Refactorizar AgregarProductoPage (2 fetch)
3. Refactorizar AgregarPlazoletaPage (4 fetch)

**Objetivo:** 0 fetch directo en las 4 páginas administrativas
