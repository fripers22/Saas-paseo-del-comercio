# Modelo de Roles

## Descripción
Gestiona las operaciones CRUD para la tabla `roles` en Supabase. Define los roles disponibles para los usuarios del sistema.

## Estructura de la Tabla
```javascript
{
  id: number,
  created_at: timestamp,
  rol: string            // ENUM: 'admin', 'propietario', 'cliente'
}
```

## Tipos de Roles

### ENUM `tipo_rol`
- **admin**: Administrador del sistema con acceso completo
- **propietario**: Dueño de tienda con permisos de gestión
- **cliente**: Usuario regular del comercio

## Uso en el Frontend

### Obtener todos los roles
```javascript
import { RolesModel } from '@/backend/supabase/models';

const roles = await RolesModel.getAll();
```

### Obtener rol por tipo
```javascript
const rolCliente = await RolesModel.getByTipo('cliente');
```

## Ejemplo de Componente React

```jsx
import { useEffect, useState } from 'react';
import { RolesModel } from '@/backend/supabase/models';

function RoleSelector() {
  const [roles, setRoles] = useState([]);
  
  useEffect(() => {
    async function loadRoles() {
      const data = await RolesModel.getAll();
      setRoles(data);
    }
    loadRoles();
  }, []);
  
  return (
    <select name="rol">
      {roles.map(rol => (
        <option key={rol.id} value={rol.id}>
          {rol.rol}
        </option>
      ))}
    </select>
  );
}
```

## Relaciones
- **Tiene muchos**: [Usuarios](../usuario/README.md) - referenciado por `roles_id`

## API Methods

| Método | Descripción |
|--------|-------------|
| `getAll()` | Obtener todos los roles |
| `getById(id)` | Obtener rol por ID |
| `getByTipo(tipo)` | Obtener rol por tipo (admin/propietario/cliente) |
| `create(data)` | Crear nuevo rol |
| `update(id, data)` | Actualizar rol |
| `delete(id)` | Eliminar rol |

## Constantes

```javascript
import { TIPOS_ROL } from '@/backend/supabase/models/roles/Roles.model';

// TIPOS_ROL.ADMIN = 'admin'
// TIPOS_ROL.PROPIETARIO = 'propietario'
// TIPOS_ROL.CLIENTE = 'cliente'
```
