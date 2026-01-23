# Modelo de Notificación

## Descripción
Gestiona las operaciones CRUD para la tabla `notificacion` en Supabase, permitiendo enviar y gestionar notificaciones de usuarios (invitaciones, alertas, mensajes del sistema).

## Estructura de la Tabla
```javascript
{
  id: number,
  created_at: timestamp,
  remitente_id: number,           // FK -> usuario.id (puede ser null para sistema)
  destinatario_id: number,        // FK -> usuario.id
  tipo: string,                   // 'invitacion_organizacion', 'mensaje_sistema', etc.
  asunto: string,
  mensaje: text,
  leida: boolean,
  fecha_leida: timestamp,
  accion_url: string,            // URL de acción (opcional)
  metadata: jsonb,               // Datos adicionales en JSON
  referencia_id: number,         // ID de entidad relacionada
  referencia_tipo: string        // Tipo de entidad relacionada
}
```

## Tipos de Notificación
- `invitacion_organizacion` - Invitación a unirse a una organización
- `aceptacion_invitacion` - Confirmación de aceptación
- `rechazo_invitacion` - Confirmación de rechazo
- `mensaje_sistema` - Mensajes del sistema
- `alerta` - Alertas importantes

## Uso

### Importar el modelo
```javascript
import NotificacionModel from '@/backend/supabase/models/notificacion/Notificacion.model';
```

### Crear notificación de invitación
```javascript
const notificacion = await NotificacionModel.crearNotificacionInvitacion({
  remitenteId: 123,
  destinatarioId: 456,
  organizacionNombre: 'Mi Organización',
  organizacionId: 10,
  miembroId: 789
});
```

### Crear notificación genérica
```javascript
const notificacion = await NotificacionModel.crearNotificacion({
  remitente_id: 123,
  destinatario_id: 456,
  tipo: 'mensaje_sistema',
  asunto: 'Bienvenido',
  mensaje: 'Bienvenido a la plataforma',
  metadata: { extra: 'data' }
});
```

### Obtener notificaciones de un usuario
```javascript
// Todas las notificaciones
const todas = await NotificacionModel.obtenerNotificacionesUsuario(usuarioId);

// Solo no leídas
const noLeidas = await NotificacionModel.obtenerNotificacionesUsuario(usuarioId, {
  leida: false
});

// Por tipo
const invitaciones = await NotificacionModel.obtenerNotificacionesUsuario(usuarioId, {
  tipo: 'invitacion_organizacion',
  limit: 10
});
```

### Marcar como leída
```javascript
await NotificacionModel.marcarComoLeida(notificacionId);
```

### Marcar todas como leídas
```javascript
await NotificacionModel.marcarTodasComoLeidas(usuarioId);
```

### Contar no leídas
```javascript
const count = await NotificacionModel.contarNoLeidas(usuarioId);
// Retorna: 5
```

## Ejemplo Completo: Flujo de Invitación

```javascript
// 1. Crear miembro pendiente en miembros_organizacion
const miembro = await MiembroModel.crearMiembro({
  organizacion_id: orgId,
  usuario_id: usuarioId,
  email: 'user@example.com',
  nombre: 'Juan Pérez',
  rol_id: 5,
  estado: 'Pendiente',
  invitado_por: anfitrionId
});

// 2. Crear notificación
await NotificacionModel.crearNotificacionInvitacion({
  remitenteId: anfitrionId,
  destinatarioId: usuarioId,
  organizacionNombre: 'Mi Organización',
  organizacionId: orgId,
  miembroId: miembro.id
});

// 3. Usuario acepta (en endpoint de aceptación)
await MiembroModel.actualizarEstado(miembro.id, 'Activo');

// 4. Crear notificación de confirmación
await NotificacionModel.crearNotificacion({
  destinatario_id: anfitrionId,
  tipo: 'aceptacion_invitacion',
  asunto: 'Invitación aceptada',
  mensaje: `Juan Pérez ha aceptado la invitación`,
  referencia_id: miembro.id,
  referencia_tipo: 'miembro_organizacion'
});
```

## Metadata Recomendada

### Para invitaciones
```json
{
  "organizacion_id": 10,
  "miembro_id": 123,
  "organizacion_nombre": "Mi Organización",
  "rol": "Emprendedor"
}
```

### Para alertas
```json
{
  "tipo_alerta": "limite_alcanzado",
  "limite": 5,
  "actual": 5
}
```

## Relaciones
- `remitente_id` → `usuario.id` (quien envía)
- `destinatario_id` → `usuario.id` (quien recibe)
- `referencia_id` → ID de cualquier entidad (miembro, organizacion, etc.)

## Índices
- `destinatario_id` - Búsqueda rápida de notificaciones de usuario
- `leida` - Filtrar por leídas/no leídas
- `tipo` - Filtrar por tipo de notificación
- `created_at` - Ordenamiento por fecha
