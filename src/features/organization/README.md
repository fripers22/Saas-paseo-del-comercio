# Módulo de Organización - Guía de Implementación

## 📋 Descripción General

Módulo completo para la visualización de una organización/plazoleta con su banner, logo, descripción, redes sociales y cuadrícula de tiendas asociadas con paginación.

## 🗂️ Estructura de Carpetas

```
src/features/organization/
├── viewmodel/
│   └── useOrganizationViewModel.js    # Hook con lógica y datos mockeados
├── view/
│   ├── components/
│   │   ├── OrganizationBanner.jsx     # Banner con nombre de org
│   │   ├── OrganizationLogo.jsx       # Logo circular superpuesto
│   │   ├── DescriptionSocialSection.jsx # Descripción + redes
│   │   ├── StoresGrid.jsx             # Cuadrícula 3x3
│   │   ├── StoreCard.jsx              # Tarjeta individual de tienda
│   │   └── Pagination.jsx             # Controles de paginación
│   └── pages/
│       └── OrganizationPage.jsx       # Página principal que integra todo
└── index.js                            # Exportaciones centralizadas

pages/
└── organizacion/
    └── [organizacionId].jsx            # Página dinámica de Next.js
```

## 🎨 Componentes Creados

### 1. **OrganizationBanner**
- Muestra imagen de banner con nombre de organización centrado
- Texto en recuadro blanco visible sobre la imagen
- Responsive a mobile

**Props:**
```jsx
<OrganizationBanner organization={organization} />
```

### 2. **OrganizationLogo**
- Círculo superpuesto sobre el banner
- Logo personalizado o fallback con inicial
- Sombra y borde blanco

**Props:**
```jsx
<OrganizationLogo organization={organization} />
```

### 3. **DescriptionSocialSection**
- Lado izquierdo: Descripción de la organización
- Lado derecho: 3 cajas de redes sociales
- Responsive: En mobile se apila verticalmente
- Soporta múltiples redes sociales (Facebook, Instagram, WhatsApp, etc.)

**Props:**
```jsx
<DescriptionSocialSection organization={organization} />
```

### 4. **StoreCard**
- Tarjeta individual de tienda
- Imagen de fachada
- Banner morado con nombre de tienda (superior izquierda)
- Logo circular (inferior derecha)
- Overlay con categoría al pasar hover
- Efecto de escala en hover

**Props:**
```jsx
<StoreCard store={store} onClick={(store) => {}} />
```

### 5. **StoresGrid**
- Cuadrícula 3x3 en desktop
- 2 columnas en tablet
- 1 columna en mobile
- Estados de carga y vacío

**Props:**
```jsx
<StoresGrid 
  stores={stores} 
  loading={loading}
  onStoreClick={(store) => {}}
/>
```

### 6. **Pagination**
- Botones anterior/siguiente
- Indicador de página actual (ej: "2/5")
- Puntos de página clicables (si hay 10 o menos páginas)
- Deshabilitado en primera/última página

**Props:**
```jsx
<Pagination
  currentPage={currentPage}
  totalPages={totalPages}
  onPreviousPage={() => {}}
  onNextPage={() => {}}
  onGoToPage={(page) => {}}
/>
```

### 7. **OrganizationPage**
- Componente principal que integra todos los anteriores
- Maneja la lógica del viewmodel
- Renderiza errores si la organización no existe

**Props:**
```jsx
<OrganizationPage organizationId="paseo-del-comercio" />
```

## 🔌 Viewmodel: useOrganizationViewModel

Hook personalizado que maneja toda la lógica de negocio.

**Características:**
- Datos mockeados de organizaciones y tiendas
- Paginación automática (9 tiendas por página)
- Simulación de delay de carga (500ms)
- Manejo de errores

**Uso:**
```jsx
const {
  organization,      // Objeto de organización
  stores,            // Array de tiendas de la página actual
  allStores,         // Array de todas las tiendas
  currentPage,       // Número de página actual
  totalPages,        // Total de páginas
  loading,           // Estado de carga
  error,             // Mensaje de error (si existe)
  goToPage,          // Ir a página específica
  goToNextPage,      // Ir a siguiente página
  goToPreviousPage   // Ir a página anterior
} = useOrganizationViewModel(organizationId);
```

## 📱 Datos Mockeados

### Organizaciones Disponibles
```javascript
{
  'paseo-del-comercio': { /* data */ },
  'centro-comercial-norte': { /* data */ }
}
```

### Estructura de una Organización
```javascript
{
  id: string,
  name: string,
  description: string,
  bannerImage: string,      // URL de imagen
  logoImage: string,         // URL de imagen
  socialMedia: [
    {
      id: number,
      name: string,
      url: string,
      icon: string  // 'facebook' | 'instagram' | 'whatsapp' | etc
    }
  ]
}
```

### Estructura de una Tienda
```javascript
{
  id: string,
  name: string,
  farefaImage: string,       // Imagen de fachada
  logo: string,              // Logo de tienda
  category: string,
  description: string
}
```

## 🚀 Cómo Usar

### 1. En una página Next.js existente
```jsx
import { OrganizationPage } from '@/src/features/organization';

export default function MyPage() {
  return <OrganizationPage organizationId="paseo-del-comercio" />;
}
```

### 2. Rutas dinámicas (recomendado)
La ruta `/organizacion/[organizacionId]` ya está configurada en:
```
pages/organizacion/[organizacionId].jsx
```

Acceso: `/organizacion/paseo-del-comercio`

### 3. Con datos reales (futura integración)
Reemplaza los datos mockeados en `useOrganizationViewModel.js`:

```javascript
// En lugar de MOCK_ORGANIZATIONS, hacer fetch a API:
const response = await fetch(`/api/organizaciones/${organizationId}`);
const org = await response.json();
```

## 🎨 Estilos y Colores

**Colores principales:**
- Morado principal: `#7c3aed`
- Morado oscuro: `#6d28d9`
- Gris claro: `#f9f9f9`
- Gris oscuro: `#333`
- Gris medio: `#666`

**Elementos principales:**
- Banner nombre: Box blanco con shadow
- Logo: Círculo blanco con shadow
- Banner tienda: Gradiente morado
- Social boxes: Blanco con borde gris, efecto hover morado
- Pagination: Botones circulares con hover morado

## 📱 Responsividad

### Desktop (1024px+)
- Grid 3x3
- Banner 300px de alto
- Logo 140px de diámetro

### Tablet (768px - 1023px)
- Grid 2 columnas
- Elementos escalados proporcionalmente

### Mobile (< 768px)
- Grid 1 columna
- Banner 250px de alto
- Logo 110px de diámetro
- Fonts reducidos
- Padding ajustado

## 🔄 Estados

### Loading
Muestra mensaje "Cargando tiendas..." mientras se cargan los datos

### Empty
Muestra "No hay tiendas disponibles" si no hay tiendas

### Error
Muestra mensaje de error si la organización no existe

## 🔗 Integración Futura

Para conectar con backend real:

1. **Reemplazar datos mockeados** en `useOrganizationViewModel.js`
2. **Crear servicio API** en `src/services/organizationService.js`
3. **Actualizar las consultas** a Supabase si es necesario
4. **Mantener la misma estructura de datos** para compatibilidad

## 📝 Notas Importantes

- Todos los estilos son inline con CSS-in-JS (styled-jsx)
- Los componentes son totalmente responsive
- El viewmodel usa datos mockeados para desarrollo
- La paginación recarga automáticamente al cambiar página
- Los enlaces de redes sociales abren en nueva pestaña

## ✅ Checklist de Implementación

- ✅ Estructura de carpetas
- ✅ Hook viewmodel con datos mockeados
- ✅ Componente Banner
- ✅ Componente Logo
- ✅ Componente Description + Social
- ✅ Componente Store Card
- ✅ Componente Grid
- ✅ Componente Pagination
- ✅ Página principal (OrganizationPage)
- ✅ Página dinámica Next.js
- ✅ Estilos responsive
- ✅ Manejo de errores y estados

## 🎯 Próximos Pasos

1. Prueba la vista en `/organizacion/paseo-del-comercio`
2. Personaliza los datos mockeados según tu necesidad
3. Agrega más organizaciones a `MOCK_ORGANIZATIONS`
4. Integra con backend cuando esté listo
5. Agrega navegación desde otras vistas
