# 📊 Gestión de Organizaciones - Datos Centralizados

**Ubicación**: `src/shared/data/GestionOrganizacion/`

## Contenido

### `manageOrganizationData.js`
Archivo central con todos los textos, configuraciones, constantes y utilidades para el panel de administración de organizaciones.

**Exportaciones principales**:

#### Configuración
- `organizationLimits` - Límites del sistema (máximo de miembros, tamaño de logo, etc.)
- `MEMBER_STATUS` - Estados de miembros (Activo, Pendiente, Rechazado)
- `MEMBER_ROLES` - Roles disponibles (Cliente, Emprendedor)
- `invitationConfig` - Configuración del modal de invitaciones
- `invitationTexts` - Textos específicos del modal de invitaciones
- `invitationEndpoints` - Endpoints de API para invitaciones

#### Textos de UI
- `sectionTitles` - Títulos de secciones
- `labels` - Etiquetas de campos
- `buttons` - Textos de botones
- `messages` - Mensajes de éxito, error, confirmación, etc.
- `icons` - Iconos utilizados en la interfaz
- `statusBadges` - Badges de estado con estilos

#### Utilidades
- `getRoleName(roleId)` - Obtiene el nombre legible de un rol
- `getStatusBadge(status)` - Obtiene información del badge de estado
- `formatDate(dateString)` - Formatea fecha al formato español
- `formatDateTime(dateString)` - Formatea fecha y hora
- `isHost(memberEmail, hostEmail)` - Verifica si es anfitrión
- `canInviteMoreMembers(currentCount)` - Valida si se pueden invitar más miembros
- `canModifyMember(member, hostEmail)` - Valida si un miembro puede ser modificado
- `toggleMemberRole(currentRoleId)` - Alterna entre roles

#### Esquemas de Datos
- `organizationSchema` - Estructura de una organización
- `memberSchema` - Estructura de un miembro
- `logoSchema` - Estructura del logo

#### Endpoints API
- `apiEndpoints` - Rutas de API para organizaciones, miembros, logos y tiendas

---

## Uso

### Importación Básica
```javascript
import {
  MEMBER_STATUS,
  MEMBER_ROLES,
  labels,
  buttons,
  messages,
  getRoleName,
  getStatusBadge,
  formatDate
} from '@/shared/data/GestionOrganizacion';
```

### Ejemplo en Componente
```javascript
import React, { useState } from 'react';
import {
  labels,
  buttons,
  messages,
  statusFilterOptions,
  getRoleName,
  getStatusBadge,
  formatDate,
  canInviteMoreMembers,
  canModifyMember,
  MEMBER_STATUS
} from '@/shared/data/GestionOrganizacion';

const MembersTable = ({ members, organization }) => {
  const [filter, setFilter] = useState('all');
  
  // Verificar si se pueden invitar más miembros
  const { canInvite, reason } = canInviteMoreMembers(members.length);
  
  // Filtrar miembros
  const filteredMembers = members.filter(m => 
    filter === 'all' || m.estado === filter
  );

  return (
    <div>
      <h3>{labels.members}</h3>
      
      {/* Botón de invitar */}
      <button disabled={!canInvite} title={reason}>
        {buttons.inviteMember}
      </button>
      
      {/* Filtro */}
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        {statusFilterOptions.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      
      {/* Tabla */}
      <table>
        <thead>
          <tr>
            <th>{labels.memberName}</th>
            <th>{labels.memberEmail}</th>
            <th>{labels.memberRole}</th>
            <th>{labels.memberStatus}</th>
            <th>{labels.invitationDate}</th>
            <th>{labels.actions}</th>
          </tr>
        </thead>
        <tbody>
          {filteredMembers.map(member => {
            const status = getStatusBadge(member.estado);
            const { canModify } = canModifyMember(member, organization.email_anfitrion);
            
            return (
              <tr key={member.id}>
                <td>{member.nombre}</td>
                <td>{member.email}</td>
                <td>{getRoleName(member.rol_id)}</td>
                <td>
                  <span className={status.class}>
                    {status.icon} {status.text}
                  </span>
                </td>
                <td>{formatDate(member.fecha_invitacion)}</td>
                <td>
                  {canModify && member.estado === MEMBER_STATUS.ACCEPTED && (
                    <>
                      <button>{buttons.changeRole}</button>
                      <button>{buttons.removeMember}</button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MembersTable;
```

### Ejemplo de Mensajes Dinámicos
```javascript
import { messages } from '@/shared/data/GestionOrganizacion';

// Mensajes de éxito
const handleInviteSuccess = (email) => {
  toast.success(messages.memberInvited(email));
};

const handleRemoveSuccess = (name) => {
  toast.success(messages.memberRemoved(name));
};

const handleRoleChange = (name, newRole) => {
  toast.success(messages.roleChanged(name, newRole));
};

// Mensajes de confirmación
const confirmRemove = (member) => {
  if (confirm(messages.confirmRemoveMember(member.nombre, member.email))) {
    // Proceder con la eliminación
  }
};
```

### Ejemplo con Endpoints API
```javascript
import { apiEndpoints } from '@/shared/data/GestionOrganizacion';

// Obtener miembros
const fetchMembers = async (orgId) => {
  const response = await fetch(apiEndpoints.getMembers(orgId));
  const data = await response.json();
  return data;
};

// Invitar miembro
const inviteMember = async (orgId, memberData) => {
  const response = await fetch(apiEndpoints.inviteMember(orgId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(memberData)
  });
  return response.json();
};

// Actualizar miembro
const updateMember = async (orgId, memberId, updates) => {
  const response = await fetch(apiEndpoints.updateMember(orgId, memberId), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return response.json();
};
```

---

## Constantes Importantes

### Estados de Miembros
```javascript
MEMBER_STATUS.ACCEPTED  // "Activo"
MEMBER_STATUS.PENDING   // "Pendiente"
MEMBER_STATUS.REJECTED  // "Rechazado"
```

### Roles
```javascript
MEMBER_ROLES.CLIENTE      // 1
MEMBER_ROLES.EMPRENDEDOR  // 5
```

### Límites
```javascript
organizationLimits.maxMembers     // 5
organizationLimits.maxStores      // 100
organizationLimits.maxLogoSize    // 5MB
organizationLimits.allowedImageTypes // ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
```

---

## Integración con Base de Datos

Todos los endpoints están preparados para conectarse con la API real de Supabase.

### Estructura de Tablas Requeridas

#### `organizacion`
```sql
- id (uuid, PK)
- nombre (text)
- tipo (text)
- descripcion (text)
- email_anfitrion (text)
- anfitrion_id (uuid, FK -> usuario.id)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `miembros_organizacion`
```sql
- id (uuid, PK)
- organizacion_id (uuid, FK -> organizacion.id)
- usuario_id (uuid, FK -> usuario.id)
- email (text)
- nombre (text)
- rol_id (integer)
- estado (text)
- fecha_invitacion (timestamp)
- fecha_aceptacion (timestamp)
- invitado_por (uuid)
```

#### `imagen_organizacion`
```sql
- id (uuid, PK)
- organizacion_id (uuid, FK -> organizacion.id)
- url_imagen (text)
- tipo_imagen (text)
- alt (text)
- created_at (timestamp)
```

---

## Modal de Invitaciones

### Configuración (`invitationConfig`)

```javascript
{
  searchDebounceTime: 300,           // Tiempo de espera para búsqueda
  minSearchLength: 2,                // Mínimo de caracteres para buscar
  defaultRoleForInvitations: 5,      // Rol por defecto (Emprendedor)
  maxSelectableUsers: 5,             // Máximo de usuarios seleccionables
  initialMemberStatus: 'Pendiente'   // Estado inicial de invitados
}
```

### Textos (`invitationTexts`)

Todos los textos del modal están centralizados:

```javascript
// Títulos
invitationTexts.modalTitle // "Invitar Nuevo Miembro"

// Labels
invitationTexts.searchLabel // "🔍 Buscar por nombre o email"

// Botones
invitationTexts.submitButton(2) // "📧 Enviar 2 Invitaciones"
invitationTexts.addUserButton // "➕ Añadir"

// Validaciones
invitationTexts.validation.selectAtLeastOne
invitationTexts.validation.maxMembersReached(5)
invitationTexts.validation.userAlreadySelected

// Resultados
invitationTexts.result.allSuccess(3)
invitationTexts.result.partialSuccess(2, 1)
```

### Endpoints (`invitationEndpoints`)

```javascript
// Búsqueda de usuarios
invitationEndpoints.searchUsers(query)
// → /api/usuarios/buscar?query=...

// Invitar miembros
invitationEndpoints.inviteMembers(organizacionId)
// → /api/organizaciones/[id]/miembros

// Aceptar/Rechazar
invitationEndpoints.acceptInvitation(miembroId)
invitationEndpoints.rejectInvitation(miembroId)
```

### Uso en Componente

```javascript
import React from 'react';
import { 
  invitationConfig, 
  invitationTexts, 
  invitationEndpoints 
} from '@/shared/data/GestionOrganizacion';

const InviteMemberModal = ({ organizacionId }) => {
  // Usar configuración
  const debounceTime = invitationConfig.searchDebounceTime;
  const maxUsers = invitationConfig.maxSelectableUsers;
  
  // Usar textos
  const title = invitationTexts.modalTitle;
  const placeholder = invitationTexts.searchPlaceholder;
  
  // Usar endpoints
  const searchUrl = invitationEndpoints.searchUsers(query);
  const inviteUrl = invitationEndpoints.inviteMembers(organizacionId);
  
  // ...lógica del componente
};
```

---

## Ventajas de Esta Centralización

1. ✅ **Único punto de verdad** - Todos los textos y configuraciones en un solo lugar
2. ✅ **Fácil mantenimiento** - Cambiar un texto o límite afecta toda la aplicación
3. ✅ **Consistencia** - Mismo formato y mensajes en toda la UI
4. ✅ **Internacionalización lista** - Preparado para agregar múltiples idiomas
5. ✅ **Tipado claro** - Esquemas documentados para TypeScript futuro
6. ✅ **Testing simplificado** - Utilidades reutilizables para tests
7. ✅ **Documentación integrada** - Comentarios JSDoc en todas las funciones

---

## Próximos Pasos

- [x] Centralizar configuración del modal de invitaciones
- [x] Integrar InviteMemberModal con constantes centralizadas
- [ ] Conectar con API real de Supabase
- [ ] Implementar gestión de tiendas asociadas
- [ ] Agregar soporte multiidioma
- [ ] Crear tests unitarios para utilidades
