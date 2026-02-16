/**
 * ESTRUCTURA Y FLUJO DE LA VISTA DE ORGANIZACIÓN
 * 
 * Este archivo muestra cómo fluyen los datos a través de los componentes
 */

/*
╔════════════════════════════════════════════════════════════════╗
║                    FLUJO DE DATOS Y COMPONENTES               ║
╚════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────┐
│  useOrganizationViewModel(organizationId)                       │
│  Hook custom que maneja:                                        │
│  - Obtención de datos (mockeados)                               │
│  - Paginación (9 por página)                                    │
│  - Estados (loading, error)                                     │
└─────────────────────────┬───────────────────────────────────────┘
                          │
        ┌─────────────────┴─────────────────┐
        │                                   │
        ▼                                   ▼
   organization                          stores[]
   {                                     [{
     id,                                   id,
     name,                                 name,
     description,                          farefaImage,
     bannerImage,                          logo,
     logoImage,                            category,
     socialMedia[]                         description
   }                                     }]
        │                                   │
        │                                   │
        ▼                                   ▼
   OrganizationBanner            StoresGrid
   - Imagen fondo                - Grid 3x3
   - Nombre en recuadro          - Responsive
   - Overlay                     - Estados
        │                            │
        │                            │
        ├──────────┬────────────────┤
        │          │                │
        ▼          ▼                ▼
      Logo    Description        StoreCard x9
                  +Social        - Fachada
                              - Banner morado
                              - Logo circular
                              - Overlay categoría
                                  │
                                  ├──────────────────────┐
                                  │                      │
                                  ▼                      ▼
                              Página 1              Paginación
                            (9 tiendas)            - Anterior
                                                   - Página X/Y
                                                   - Siguiente
                                                   - Puntos (1-10)

═════════════════════════════════════════════════════════════════════
*/

/*
╔════════════════════════════════════════════════════════════════╗
║                     ÁRBOL DE COMPONENTES                       ║
╚════════════════════════════════════════════════════════════════╝

pages/organizacion/[organizacionId].jsx
  └─ OrganizationPage (Dynamic)
      └─ useOrganizationViewModel(organizationId)
          ├─ OrganizationBanner
          │   └─ <div> con banner image + overlay + nombre
          │
          ├─ OrganizationLogo
          │   └─ <div> circular con imagen logo
          │
          ├─ DescriptionSocialSection
          │   ├─ <div> con descripción (50%)
          │   └─ <div> con redes sociales (50%)
          │       └─ SocialBox x 3
          │           ├─ Icon
          │           └─ Name
          │
          ├─ StoresGrid
          │   └─ StoreCard x 9 (current page)
          │       ├─ Image container
          │       │   ├─ Facade image
          │       │   ├─ Name banner (morado)
          │       │   └─ Logo badge (circular)
          │       └─ Info overlay
          │           └─ Category
          │
          └─ Pagination
              ├─ Previous button
              ├─ Page info (X / Y)
              ├─ Next button
              └─ Dots [1] [2] [3] [4]

═════════════════════════════════════════════════════════════════════
*/

/*
╔════════════════════════════════════════════════════════════════╗
║                    DATOS MOCKEADOS (Estructura)                ║
╚════════════════════════════════════════════════════════════════╝

MOCK_ORGANIZATIONS = {
  'paseo-del-comercio': {
    id: 'paseo-del-comercio',
    name: 'Paseo del Comercio',
    description: '...',
    bannerImage: '/assets/backgrounds/banner-default.jpg',
    logoImage: '/public/uploads/logo-paseo-del-comercio.png',
    socialMedia: [
      { id: 1, name: 'Facebook', url: '...', icon: 'facebook' },
      { id: 2, name: 'Instagram', url: '...', icon: 'instagram' },
      { id: 3, name: 'WhatsApp', url: '...', icon: 'whatsapp' }
    ]
  },
  'centro-comercial-norte': { ... }
}

MOCK_STORES = {
  'paseo-del-comercio': [
    {
      id: 'store-1',
      name: 'Apple',
      farefaImage: '/public/assets/facades/apple-store.jpg',
      logo: '/public/uploads/logos/apple-logo.png',
      category: 'Electrónica',
      description: 'Productos Apple originales'
    },
    ... (11 tiendas más)
  ],
  'centro-comercial-norte': [ ... ]
}

═════════════════════════════════════════════════════════════════════
*/

/*
╔════════════════════════════════════════════════════════════════╗
║                    PAGINACIÓN (Flujo)                          ║
╚════════════════════════════════════════════════════════════════╝

Total de tiendas: 12
Tiendas por página: 9
Total de páginas: 2 (9 + 3)

Página 1 (Tiendas 1-9):
  ┌─────────────────────────┐
  │ T1  │ T2  │ T3          │
  ├─────────────────────────┤
  │ T4  │ T5  │ T6          │
  ├─────────────────────────┤
  │ T7  │ T8  │ T9          │
  └─────────────────────────┘
  ┌─────────────────────────┐
  │  ‹   1/2   ›  [1] [2]   │
  └─────────────────────────┘

Página 2 (Tiendas 10-12):
  ┌─────────────────────────┐
  │ T10 │ T11 │ T12         │
  │     │     │ (vacío)     │
  │     │     │ (vacío)     │
  └─────────────────────────┘
  ┌─────────────────────────┐
  │  ‹   2/2   ›  [1] [2]   │
  └─────────────────────────┘

currentPage = 1
totalPages = Math.ceil(12 / 9) = 2
currentStores = STORES.slice(0, 9) = [T1...T9]

Cuando user hace click "Siguiente":
- setCurrentPage(2)
- currentStores = STORES.slice(9, 18) = [T10, T11, T12]
- Scroll al top automático

═════════════════════════════════════════════════════════════════════
*/

/*
╔════════════════════════════════════════════════════════════════╗
║                  RESPONSIVIDAD (Breakpoints)                   ║
╚════════════════════════════════════════════════════════════════╝

DESKTOP (1024px+)
┌─────────────────────────────────────────────────────┐
│ HEADER GLOBAL                                       │
├─────────────────────────────────────────────────────┤
│              BANNER (300px)                         │
│                   ⭕ LOGO                           │
├─────────────────────────────────────────────────────┤
│ DESCRIPCIÓN (50%)      │ REDES SOCIALES (50%)       │
├─────────────────────────────────────────────────────┤
│ TIENDA 1 │ TIENDA 2 │ TIENDA 3                     │
│ TIENDA 4 │ TIENDA 5 │ TIENDA 6                     │
│ TIENDA 7 │ TIENDA 8 │ TIENDA 9                     │
├─────────────────────────────────────────────────────┤
│  ‹    1/2    ›   [1] [2]                           │
└─────────────────────────────────────────────────────┘

TABLET (768px - 1023px)
┌──────────────────────────────────┐
│ HEADER                           │
├──────────────────────────────────┤
│     BANNER (280px)               │
│          ⭕ LOGO                 │
├──────────────────────────────────┤
│ DESCRIPCIÓN          │ REDES     │
│                      │ SOCIALES  │
├──────────────────────────────────┤
│ TIENDA 1  │ TIENDA 2              │
│ TIENDA 3  │ TIENDA 4              │
│ TIENDA 5  │ TIENDA 6              │
│ TIENDA 7  │ TIENDA 8              │
│ TIENDA 9  │                       │
├──────────────────────────────────┤
│  ‹   1/2   ›  [1][2]             │
└──────────────────────────────────┘

MOBILE (< 768px)
┌────────────────────┐
│ HEADER             │
├────────────────────┤
│  BANNER (250px)    │
│      ⭕ LOGO       │
├────────────────────┤
│ DESCRIPCIÓN        │
├────────────────────┤
│ REDES SOCIALES     │
│ [Facebook]         │
│ [Instagram]        │
│ [WhatsApp]         │
├────────────────────┤
│ TIENDA 1           │
│ TIENDA 2           │
│ TIENDA 3           │
│ ...                │
├────────────────────┤
│ ‹  1/4  ›          │
│ [1][2][3][4]       │
└────────────────────┘

═════════════════════════════════════════════════════════════════════
*/

/*
╔════════════════════════════════════════════════════════════════╗
║                   COLORES Y ESTILOS                            ║
╚════════════════════════════════════════════════════════════════╝

Paleta Principal:
- Morado: #7c3aed (links, hover, botones activos)
- Morado oscuro: #6d28d9 (gradientes)
- Blanco: #ffffff (fondos, texto contraste)
- Gris claro: #f9f9f9 (fondos)
- Gris: #e0e0e0 (bordes)
- Gris medio: #666 (texto secundario)
- Gris oscuro: #333 (texto principal)

Elementos:
- Banner nombre: box blanco con shadow
- Logo: círculo blanco con border y shadow
- Banner tienda: gradiente morado
- Redes: box blanco con border gris, hover morado
- Tarjetas: white con rounded corners y shadow
- Botones paginación: circular con border gris, hover morado

Efectos:
- Hover tienda: scale(1.05) en imagen
- Hover social: translate(-2px) + shadow morado
- Hover botón paginación: scale(1.1) + border morado
- Transiciones: 0.3s ease

═════════════════════════════════════════════════════════════════════
*/

/*
╔════════════════════════════════════════════════════════════════╗
║                    CASOS DE USO COMUNES                        ║
╚════════════════════════════════════════════════════════════════╝

1. VER ORGANIZACIÓN Y SUS TIENDAS:
   User → URL /organizacion/paseo-del-comercio
   → Página carga datos
   → Ve banner, logo, descripción, 9 tiendas en grid

2. PAGINAR TIENDAS:
   User → Click "Siguiente"
   → currentPage = 2
   → Nuevas 9 tiendas se muestran
   → Scroll automático al top

3. CLICK EN RED SOCIAL:
   User → Click en box Facebook
   → window.open(url, '_blank')
   → Se abre red social en nueva pestaña

4. CLICK EN TIENDA (futuro):
   User → Click en tarjeta de tienda
   → handleStoreClick(store)
   → router.push(/tienda/${store.id})
   → Navega a página de tienda

5. VER EN MOBILE:
   User → Abre en teléfono (375px)
   → Grid se convierte a 1 columna
   → Banner y logo se escalan
   → Descripción y redes se apilan

═════════════════════════════════════════════════════════════════════
*/

export default null; // Este es un archivo de documentación
