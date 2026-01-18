# Modelo de Usuario

## Descripción
Gestiona las operaciones CRUD para la tabla `usuario` en Supabase, con integración de Clerk para autenticación.

## Estructura de la Tabla
```javascript
{
  id: number,
  fecha_registro: timestamp,
  clerk_user_id: string,       // ID de Clerk
  nombre_completo: string,
  email: string,
  telefono: string,
  ultimo_login: timestamp,
  perfil_publico: boolean,
  roles_id: number,            // FK -> roles.id
  estado_usuario: string       // 'activo', 'inactivo', 'suspendido'
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { Usuario } from '@/backend/models';
```

### 2. Obtener todos los usuarios
```javascript
const usuarios = await Usuario.getAll();
// Retorna array de todos los usuarios
```

### 3. Obtener usuario por ID de Supabase
```javascript
const usuario = await Usuario.getById(1);
// Retorna objeto con datos del usuario
```

### 4. Obtener usuario por Clerk ID (Importante)
```javascript
import { useUser } from '@clerk/nextjs';

const { user } = useUser();
const usuarioData = await Usuario.getByClerkId(user.id);
// Retorna datos del usuario desde Supabase usando Clerk ID
```

### 5. Crear nuevo usuario (al registrarse)
```javascript
const nuevoUsuario = await Usuario.create({
  clerk_user_id: user.id,
  nombre_completo: user.fullName,
  email: user.primaryEmailAddress.emailAddress,
  roles_id: 3,              // ID del rol 'cliente' en la tabla roles
  estado_usuario: 'activo'
});
```

### 6. Actualizar perfil de usuario
```javascript
const actualizado = await Usuario.update(usuarioId, {
  nombre_completo: "Nuevo Nombre",
  telefono: "3001234567",
  direccion: "Nueva dirección"
});
```

### 7. Eliminar usuario
```javascript
await Usuario.delete(usuarioId);
```

## Ejemplo de Componente React con Clerk

```javascript
import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Usuario } from '@/backend/models';

export default function PerfilUsuario() {
  const { user, isLoaded } = useUser();
  const [usuarioData, setUsuarioData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarPerfil() {
      if (!isLoaded || !user) return;
      
      try {
        // Buscar usuario en Supabase usando Clerk ID
        let data = await Usuario.getByClerkId(user.id);
        
        // Si no existe, crearlo
        if (!data) {
          data = await Usuario.create({
            clerk_user_id: user.id,
            nombre_completo: user.fullName,
            email: user.primaryEmailAddress.emailAddress,
            avatar_url: user.imageUrl,
            rol_usuario: 'cliente',
            estado_usuario: 'activo'
          });
        }
        
        setUsuarioData(data);
      } catch (error) {
        console.error('Error al cargar perfil:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarPerfil();
  }, [user, isLoaded]);

  if (!isLoaded || loading) return <p>Cargando...</p>;

  return (
    <div>
      <img src={usuarioData.avatar_url} alt="Avatar" />
      <h2>{usuarioData.nombre_completo}</h2>
      <p>{usuarioData.email}</p>
      <p>Rol: {usuarioData.rol_usuario}</p>
      <p>Estado: {usuarioData.estado_usuario}</p>
    </div>
  );
}
```

## Integración con Clerk

### Sincronización automática en registro
```javascript
// En _app.jsx o layout
import { useUser } from '@clerk/nextjs';
import { UsuarioModel, RolesModel } from '@/backend/supabase/models';

function SyncUser() {
  const { user, isLoaded } = useUser();
  
  useEffect(() => {
    if (isLoaded && user) {
      UsuarioModel.getByClerkId(user.id).then(async (data) => {
        if (!data) {
          // Obtener el ID del rol 'cliente'
          const rolCliente = await RolesModel.getByTipo('cliente');
          
          await UsuarioModel.create({
            clerk_user_id: user.id,
            nombre_completo: user.fullName,
            email: user.primaryEmailAddress.emailAddress,
            roles_id: rolCliente.id,
            estado_usuario: 'activo'
          });
        }
      });
    }
  }, [user, isLoaded]);
  
  return null;
}
```

## Relaciones
- **Pertenece a**: [Roles](../roles/README.md) - referenciado por `roles_id`
- **Tiene muchas**: [Tiendas](../tienda/README.md) como propietario
- **Tiene muchas**: [Valoraciones](../valoraciones/README.md)
