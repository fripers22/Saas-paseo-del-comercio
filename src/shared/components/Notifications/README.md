# 🔔 Sistema de Notificaciones

## Componente: NotificationBell

Componente de campana de notificaciones que muestra un badge con el contador de notificaciones sin leer y despliega un dropdown con la lista de notificaciones al hacer clic.

---

## 📁 Ubicación

```
src/shared/components/Notifications/
  ├── NotificationBell.jsx       ✅ Componente principal
  ├── NotificationBell.module.css ✅ Estilos CSS Modules
  └── index.js                    ✅ Exportaciones
```

---

## 🎯 Características

### ✅ Badge con Contador
- Muestra el número de notificaciones sin leer
- Animación de pulso para llamar la atención
- Formato "9+" cuando hay más de 9 notificaciones
- **Actualización en tiempo real vía WebSockets (Supabase Realtime)**
- Badge aparece instantáneamente cuando llega nueva notificación
- Sin polling, sin sobrecostos adicionales

### ✅ Dropdown Interactivo
- Se abre al hacer clic en la campana
- Cierra automáticamente al hacer clic fuera
- Animación suave de apertura (slide down)
- Scroll interno cuando hay muchas notificaciones

### ✅ Lista de Notificaciones
- Muestra ícono según el tipo de notificación
- Badge azul en notificaciones sin leer
- Tiempo relativo ("Hace 5m", "Hace 2h", etc.)
- Click para marcar como leída y navegar
- Máximo 10 notificaciones en el dropdown

### ✅ Acciones
- "Marcar todas como leídas" - Marca todas sin leer
- "Ver todas las notificaciones" - Navega a vista completa
- Click en notificación individual - Marca como leída y navega según tipo

### ✅ Estados
- Loading: Mientras carga las notificaciones
- Empty: Cuando no hay notificaciones
- Unread: Destacado para notificaciones sin leer

---

## 🎨 Integración en Headers

### Header de Inicio (`src/shared/components/Header/Header.jsx`)
```jsx
import { NotificationBell } from '../Notifications';

// En el render, dentro de header-right:
{isSignedIn && <NotificationBell />}
```

### Header del Dashboard (`src/store/view/components/DashboardResponsiveHeader.jsx`)
```jsx
import { NotificationBell } from '../../../shared/components/Notifications';

// Desktop:
<div className="dashboard-header-actions dashboard-header-actions-desktop">
  <NotificationBell />
</div>

// Móvil:
<div className="dashboard-header-actions-mobile">
  <NotificationBell />
</div>
```

---

## 📊 Tipos de Notificaciones

| Tipo | Ícono | Descripción |
|------|-------|-------------|
| `invitacion_organizacion` | 📨 | Invitación para unirse a organización |
| `aceptacion_invitacion` | ✅ | Usuario aceptó tu invitación |
| `rechazo_invitacion` | ❌ | Usuario rechazó tu invitación |
| `alerta` | ⚠️ | Alertas del sistema |
| `mensaje_sistema` | 🔔 | Mensajes generales |

---

## 🔄 Flujo de Funcionamiento

### 1. Conexión Realtime (WebSockets)
```
Usuario autenticado → useAuthUser obtiene dbUser
  ↓
Establece conexión WebSocket → Supabase Realtime
  ↓
Se suscribe a tabla 'notificacion' filtrado por destinatario_id
  ↓
Carga contador inicial → GET /api/notificaciones?leida=false
  ↓
Queda escuchando eventos en tiempo real
```

### 2. Nueva Notificación (Tiempo Real)
```
Admin invita usuario → API crea registro en tabla notificacion
  ↓
Supabase Realtime detecta INSERT
  ↓
WebSocket envía evento al cliente (usuario invitado)
  ↓
NotificationBell recibe evento → Incrementa badge (+1)
  ↓
Usuario ve badge aparecer INSTANTÁNEAMENTE ✨
```

### 2. Abrir Dropdown
```
Click en campana → setIsOpen(true)
  ↓
GET /api/notificaciones?limit=10
  ↓
Muestra lista de notificaciones
```

### 3. Click en Notificación
```
Click en notificación → handleNotificationClick()
  ↓
Si no está leída → PUT /api/notificaciones/[id]
  ↓
Parsea metadata y navega según tipo
  ↓
Cierra dropdown
```

### 4. Marcar Todas como Leídas
```
Click "Marcar todas" → handleMarkAllAsRead()
  ↓
PUT /api/notificaciones
  ↓
Actualiza UI localmente (unreadCount = 0)
```

---

## 🎭 Animaciones

- **Badge Pulse**: Pulsa cada 2 segundos cuando hay notificaciones
- **Bell Ring**: Campana se balancea al hacer hover
- **Dropdown Slide**: Aparece con efecto slide-down
- **Hover Effects**: Transiciones suaves en botones y notificaciones

---

## 📱 Responsive

### Desktop (> 768px)
- Dropdown ancho: 380px
- Posicionado a la derecha
- Máximo 400px de altura con scroll

### Móvil (≤ 480px)
- Dropdown ancho: 100vw - 16px
- Máximo 300px de altura
- Scroll interno optimizado

---

## 🌙 Modo Oscuro

El componente soporta modo oscuro automáticamente usando:
- Variables CSS (`--bg-primary`, `--text-primary`, etc.)
- Media query `@media (prefers-color-scheme: dark)`
- Colores ajustados para mejor contraste

---

## 🔗 Endpoints Utilizados

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/notificaciones` | Obtener notificaciones del usuario |
| GET | `/api/notificaciones?leida=false` | Solo no leídas (para contador) |
| PUT | `/api/notificaciones/[id]` | Marcar notificación como leída |
| PUT | `/api/notificaciones` | Marcar todas como leídas |

---

## 🎯 Navegación por Tipo

```javascript
// Invitación a organización
tipo === 'invitacion_organizacion'
  → window.location.href = '/dashboard?section=organizaciones'

// Otras notificaciones
// Agregar más casos según necesidad
```

---

## 🔧 Personalización

### Habilitar Polling Automático (No Recomendado)
Si quieres que el badge se actualice automáticamente cada X segundos:

```javascript
// En NotificationBell.jsx después de la carga inicial
useEffect(() => {
  if (!dbUser) return;
  
  const fetchUnreadCount = async () => {
    // ... código de fetch
  };
  
  fetchUnreadCount(); // Carga inicial
  
  // ADVERTENCIA: Puede causar sobrecostos con muchos usuarios
  const interval = setInterval(fetchUnreadCount, 60000); // 1 minuto
  
  return () => clearInterval(interval);
}, [dbUser]);
```

**⚠️ Costos estimados con polling:**
- 10 usuarios: ~96,000 consultas/mes
- 100 usuarios: ~960,000 consultas/mes
- 1,000 usuarios: ~9,600,000 consultas/mes

### Cambiar Límite de Notificaciones
```javascript
// En NotificationBell.jsx
const response = await fetch('/api/notificaciones?limit=10'); // Cambiar 10
```

### Agregar Nuevos Tipos de Notificación
```javascript
const getNotificationIcon = (tipo) => {
  switch (tipo) {
    case 'nuevo_tipo':
      return '🎉'; // Agregar nuevo caso
    // ...
  }
};
```

---

## ✅ Testing

### Probar Notificaciones:
1. Invitar usuario a organización → Aparece badge con "1"
2. Click en campana → Se abre dropdown con invitación
3. Click en notificación → Marca como leída y navega
4. Verificar que badge se actualiza a "0"

### Probar Polling:
1. Abrir dos navegadores con usuarios diferentes
2. Invitar desde usuario A
3. Esperar 30 segundos en usuario B
4. Badge debe aparecer automáticamente

---

## 📦 Dependencias

- `react` - Hooks (useState, useEffect, useRef)
- `@/shared/data/Login/useAuthUser` - Obtener usuario autenticado
- CSS Modules - Estilos aislados

---

## 🚀 Próximas Mejoras

- [ ] WebSockets para notificaciones en tiempo real
- [ ] Sonido al recibir notificación
- [ ] Filtros por tipo de notificación
- [ ] Paginación en vista completa
- [ ] Marcar como leída sin abrir dropdown
- [ ] Configuración de notificaciones por usuario

---

**Fecha de Creación**: 22 de enero de 2026  
**Estado**: ✅ Funcional e integrado en ambos headers
