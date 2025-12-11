# 🚀 Guía de Desarrollo - Next.js

## 📋 Índice
1. [Cambios Principales](#cambios-principales)
2. [Estructura del Proyecto](#estructura-del-proyecto)
3. [Cómo Crear Nuevas Páginas](#cómo-crear-nuevas-páginas)
4. [Navegación](#navegación)
5. [Gestión de CSS](#gestión-de-css)
6. [SSR vs CSR](#ssr-vs-csr)
7. [Reglas Importantes](#reglas-importantes)
8. [Comandos](#comandos)
9. [Solución de Problemas](#solución-de-problemas)

---

## 🔄 Cambios Principales

### ❌ **YA NO USAMOS:**
- ~~`react-router-dom`~~ directamente (excepto a través del adaptador)
- ~~`ReactDOM.createRoot`~~
- ~~`index.html`~~
- ~~`vite.config.js`~~
- ~~`<BrowserRouter>`, `<Routes>`, `<Route>`~~

### ✅ **AHORA USAMOS:**
- **Next.js 16.0.8** con sistema de páginas (`pages/`)
- **Navegación de Next.js** vía `next/navigation` y adaptador `lib/navigation.js`
- **Renderizado híbrido** (SSR y CSR según necesidad)
- **CSS centralizado** en `pages/_app.jsx`

---

## 📁 Estructura del Proyecto

```
proyecto/
├── pages/                    # ⭐ RUTAS DE LA APLICACIÓN
│   ├── _app.jsx             # App global (CSS, providers)
│   ├── _document.jsx        # HTML base
│   ├── index.jsx            # Ruta: /
│   ├── login.jsx            # Ruta: /login
│   ├── registro.jsx         # Ruta: /registro
│   ├── crear-tienda.jsx     # Ruta: /crear-tienda
│   ├── dashboard/
│   │   └── index.jsx        # Ruta: /dashboard
│   ├── category/
│   │   └── [categoryId].jsx # Ruta: /category/:id
│   └── store/
│       └── [storeId].jsx    # Ruta: /store/:id
│
├── src/
│   ├── features/            # Componentes por característica
│   │   ├── auth/
│   │   ├── home/
│   │   ├── category/
│   │   └── store/
│   ├── shared/              # Componentes compartidos
│   │   ├── components/
│   │   └── context/
│   └── store/
│
├── lib/
│   └── navigation.js        # ⚠️ Adaptador de navegación
│
├── public/                  # Archivos estáticos
│   └── assets/
│
└── styles/
    └── globals.css          # Estilos globales
```

---

## 🆕 Cómo Crear Nuevas Páginas

### 1. **Página Simple**

Crear archivo en `pages/` con el nombre de la ruta:

```jsx
// pages/acerca-de.jsx
export default function AcercaDe() {
  return (
    <div>
      <h1>Acerca de Nosotros</h1>
    </div>
  );
}
```
**Ruta generada:** `/acerca-de`

---

### 2. **Página con Parámetros Dinámicos**

Usar corchetes `[]` en el nombre del archivo:

```jsx
// pages/productos/[productId].jsx
import { useParams } from '../../../lib/navigation';

export default function ProductoDetalle() {
  const { productId } = useParams();
  
  return (
    <div>
      <h1>Producto ID: {productId}</h1>
    </div>
  );
}
```
**Ruta generada:** `/productos/123`, `/productos/abc`, etc.

---

### 3. **Página con Client-Side Rendering (Sin SSR)**

Para componentes que usan `localStorage`, `window`, o tienen datos dinámicos:

```jsx
// pages/mi-pagina.jsx
import dynamic from 'next/dynamic';

const MiComponente = dynamic(() => import('../src/features/miComponente'), {
  ssr: false,
  loading: () => <div>Cargando...</div>
});

export default function MiPagina() {
  return <MiComponente />;
}
```

---

## 🧭 Navegación

### ⚠️ **IMPORTANTE: Usar el Adaptador**

**NO importar directamente de `react-router-dom`:**
```jsx
❌ import { useNavigate } from 'react-router-dom';
```

**SÍ importar de `lib/navigation.js`:**
```jsx
✅ import { useNavigate } from '../../lib/navigation';
```

---

### **Hooks Disponibles**

```jsx
import { 
  useNavigate, 
  useParams, 
  useLocation 
} from '../../lib/navigation';

function MiComponente() {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  const irADashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div>
      <p>Parámetro: {params.id}</p>
      <p>Ruta actual: {location.pathname}</p>
      <button onClick={irADashboard}>Ir al Dashboard</button>
    </div>
  );
}
```

---

### **Enlaces de Navegación**

**Opción 1: Usando `<a>` + `navigate` (Recomendado para formularios)**
```jsx
import { useNavigate } from '../../lib/navigation';

function MiComponente() {
  const navigate = useNavigate();

  return (
    <a 
      href="#" 
      onClick={(e) => {
        e.preventDefault();
        navigate('/login');
      }}
    >
      Ir al Login
    </a>
  );
}
```

**Opción 2: Usando el componente Link del adaptador**
```jsx
import { Link } from '../../lib/navigation';

function MiComponente() {
  return (
    <Link to="/login">
      Ir al Login
    </Link>
  );
}
```

---

## 🎨 Gestión de CSS

### ⚠️ **REGLA CRÍTICA: CSS Global Solo en `_app.jsx`**

**❌ NO HACER ESTO en componentes:**
```jsx
// ❌ NO
import './MiComponente.css';
```

**✅ HACER ESTO:**

1. **Crear tu archivo CSS normalmente:**
```css
/* src/features/miFeature/MiComponente.css */
.mi-clase {
  color: blue;
}
```

2. **Importarlo SOLO en `pages/_app.jsx`:**
```jsx
// pages/_app.jsx
import '../src/features/miFeature/MiComponente.css';
```

3. **En tu componente, SOLO comentar:**
```jsx
// src/features/miFeature/MiComponente.jsx
// CSS importado en _app.jsx

function MiComponente() {
  return <div className="mi-clase">Hola</div>;
}
```

---

### **CSS Modules (Alternativa Recomendada)**

Si prefieres CSS con scope local:

```jsx
// MiComponente.module.css
.titulo {
  color: red;
}

// MiComponente.jsx
import styles from './MiComponente.module.css';

function MiComponente() {
  return <h1 className={styles.titulo}>Título</h1>;
}
```

---

## 🔀 SSR vs CSR

### **¿Cuándo deshabilitar SSR?**

Deshabilitar SSR (`ssr: false`) cuando tu componente:
- ✅ Usa `localStorage` o `sessionStorage`
- ✅ Usa `window` o `document`
- ✅ Tiene valores que cambian entre servidor y cliente (timestamps, random)
- ✅ Necesita datos específicos del navegador

### **Ejemplo de Error de Hydration:**

```
❌ Error: Hydration failed because the server rendered 
text didn't match the client
```

**Solución:**
```jsx
// pages/mi-pagina.jsx
import dynamic from 'next/dynamic';

const MiComponente = dynamic(() => import('../src/MiComponente'), {
  ssr: false
});
```

---

## 📜 Reglas Importantes

### ✅ **SIEMPRE:**
1. Importar CSS **SOLO** en `pages/_app.jsx`
2. Usar hooks de navegación desde `lib/navigation.js`
3. Agregar `'use client'` en componentes que usen hooks de React (useState, useEffect)
4. Verificar que las rutas en `pages/` coincidan con las URLs deseadas
5. Usar `dynamic` con `ssr: false` para componentes que usen APIs del navegador

### ❌ **NUNCA:**
1. Importar CSS directamente en componentes dentro de `src/`
2. Usar `import { useNavigate } from 'react-router-dom'` directamente
3. Usar `<BrowserRouter>`, `<Routes>`, o `<Route>`
4. Crear archivos `.html` (Next.js maneja todo el HTML)
5. Modificar `vite.config.js` (ya no existe)

---

## 💻 Comandos

### **Desarrollo:**
```bash
npm run dev
```
Inicia el servidor en http://localhost:3000

### **Build de Producción:**
```bash
npm run build
npm run start
```

### **Limpiar Cache:**
```bash
Remove-Item -Path ".next" -Recurse -Force
npm run dev
```

---

## 🔧 Solución de Problemas

### **Error: "Global CSS cannot be imported"**
**Causa:** Importaste CSS en un componente dentro de `src/`  
**Solución:** Mover el import a `pages/_app.jsx`

```jsx
// ❌ src/MiComponente.jsx
import './MiComponente.css';

// ✅ pages/_app.jsx
import '../src/MiComponente.css';
```

---

### **Error: "useNavigate() may be used only in context of Router"**
**Causa:** Importaste de `react-router-dom` directamente  
**Solución:** Importar desde `lib/navigation.js`

```jsx
// ❌ 
import { useNavigate } from 'react-router-dom';

// ✅
import { useNavigate } from '../../lib/navigation';
```

---

### **Error: "Hydration failed"**
**Causa:** Componente usa `localStorage`, `window`, o valores dinámicos  
**Solución:** Deshabilitar SSR

```jsx
// pages/mi-pagina.jsx
import dynamic from 'next/dynamic';

const MiComponente = dynamic(() => import('../src/MiComponente'), {
  ssr: false
});
```

---

### **Error 404 en rutas**
**Causa:** Archivo no está en `pages/` o nombre incorrecto  
**Solución:** Verificar estructura de archivos

```
pages/
  productos.jsx      → /productos ✅
  producto.jsx       → /producto ✅
  [id].jsx          → /:id ✅
  producto/[id].jsx  → /producto/:id ✅
```

---

## 📚 Recursos Adicionales

- [Documentación oficial de Next.js](https://nextjs.org/docs)
- [Guía de migración completa](MIGRACION_NEXT.md)
- [Adaptador de navegación](lib/navigation.js)

---

## 🎯 Checklist para Nuevas Features

Antes de crear una nueva funcionalidad:

- [ ] ¿Necesito una nueva ruta? → Crear archivo en `pages/`
- [ ] ¿Mi componente usa `localStorage` o `window`? → Usar `dynamic` con `ssr: false`
- [ ] ¿Necesito CSS? → Importarlo en `pages/_app.jsx`
- [ ] ¿Necesito navegar? → Usar hooks de `lib/navigation.js`
- [ ] ¿Tengo hooks de React? → Agregar `'use client'`

---

**Última actualización:** 11 de diciembre de 2025  
**Versión de Next.js:** 16.0.8  
**Migración completada:** 100% ✅
