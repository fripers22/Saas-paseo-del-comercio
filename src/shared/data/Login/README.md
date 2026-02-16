# 🔐 Login - Sistema de Autenticación Centralizado

Este módulo centraliza la gestión de autenticación usando **Clerk** como servicio externo y sincroniza los datos con **Supabase**.

## 📋 Tabla de Contenidos

- [Proveedor de Autenticación: Clerk](#proveedor-de-autenticación-clerk)
- [Datos que Devuelve Clerk](#datos-que-devuelve-clerk)
- [Estructura del Módulo](#estructura-del-módulo)
- [Uso en Componentes](#uso-en-componentes)
- [Ejemplos Completos](#ejemplos-completos)
- [API Reference](#api-reference)

---

## 🔑 Proveedor de Autenticación: Clerk

**Clerk** es el servicio externo que gestiona la autenticación de usuarios. Soporta múltiples métodos de login:

- 🔵 **Google** (OAuth)
- 🔵 **Facebook** (OAuth)
- 📧 **Email/Contraseña**
- 🐙 **GitHub** (OAuth)
- Y más...

### Configuración en `.env`

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

---

## 📦 Datos que Devuelve Clerk

Cuando un usuario se autentica con Clerk (Google, Facebook, etc.), recibimos este objeto:

```javascript
{
  // Identificadores
  id: "user_2abc123...",                    // Clerk User ID único
  
  // Información personal
  fullName: "Juan Pérez",
  firstName: "Juan",
  lastName: "Pérez",
  
  // Email
  primaryEmailAddress: {
    emailAddress: "juan@gmail.com",
    verification: { status: "verified" }
  },
  
  // Imagen de perfil
  imageUrl: "https://img.clerk.com/...",
  hasImage: true,
  
  // Teléfono (opcional)
  primaryPhoneNumber: {
    phoneNumber: "+57 300 123 4567"
  },
  
  // Cuentas externas vinculadas
  externalAccounts: [
    {
      provider: "google",              // 'google', 'facebook', etc.
      emailAddress: "juan@gmail.com",
      firstName: "Juan",
      lastName: "Pérez",
      imageUrl: "https://lh3.googleusercontent.com/..."
    }
  ],
  
  // Timestamps
  createdAt: 1705442400000,           // Fecha de creación
  lastSignInAt: 1705528800000,        // Último login
  updatedAt: 1705615200000,           // Última actualización
  
  // Metadata
  publicMetadata: {},                 // Datos públicos personalizados
  privateMetadata: {},                // Datos privados del server
  unsafeMetadata: {}                  // Datos editables por el usuario
}
```

---

## 📁 Estructura del Módulo

```
src/shared/data/Login/
├── index.js          # Funciones principales de sincronización
├── useAuthUser.js    # Hook personalizado para React
└── README.md         # Esta documentación
```

---

## 🚀 Uso en Componentes

### Opción 1: Hook Personalizado (Recomendado)

```jsx
import { useAuthUser } from '@/shared/data/Login/useAuthUser';

function MiComponente() {
  const { 
    clerkUser,       // Datos de Clerk
    dbUser,          // Datos de Supabase con rol
    isLoading,       // Cargando datos
    isAuthenticated, // ¿Está autenticado?
    provider,        // 'google', 'facebook', 'email'
    isAdmin,         // ¿Es admin?
    isPropietario,   // ¿Es propietario?
    isCliente,       // ¿Es cliente?
    refresh          // Refrescar datos
  } = useAuthUser();

  if (isLoading) return <div>Cargando...</div>;
  if (!isAuthenticated) return <div>No autenticado</div>;

  return (
    <div>
      <h1>Hola, {dbUser.nombre_completo}</h1>
      <p>Email: {dbUser.email}</p>
      <p>Rol: {dbUser.rol}</p>
      <p>Autenticado con: {provider}</p>
      
      {isAdmin && <button>Panel de Admin</button>}
      {isPropietario && <button>Gestionar Tienda</button>}
    </div>
  );
}
```

### Opción 2: Funciones Directas

```jsx
import { useUser } from '@clerk/nextjs';
import { syncUserWithDatabase, getAuthenticatedUserData } from '@/shared/data/Login';
import { useEffect, useState } from 'react';

function MiComponente() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [dbUser, setDbUser] = useState(null);

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      // Sincronizar con base de datos
      syncUserWithDatabase(user).then(() => {
        // Obtener datos completos
        return getAuthenticatedUserData(user.id);
      }).then(userData => {
        setDbUser(userData);
      });
    }
  }, [user, isLoaded, isSignedIn]);

  // ... resto del componente
}
```

---

## 💡 Ejemplos Completos

### Ejemplo 1: Sincronización Automática en _app.jsx

```jsx
// pages/_app.jsx
import { ClerkProvider, useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import { syncUserWithDatabase } from "@/shared/data/Login";

function UserSync() {
  const { user, isLoaded, isSignedIn } = useUser();

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      // Sincronizar automáticamente en cada login
      syncUserWithDatabase(user).catch(console.error);
    }
  }, [user, isLoaded, isSignedIn]);

  return null;
}

function MyApp({ Component, pageProps }) {
  return (
    <ClerkProvider>
      <UserSync />
      <Component {...pageProps} />
    </ClerkProvider>
  );
}

export default MyApp;
```

### Ejemplo 2: Proteger Rutas por Rol

```jsx
import { useAuthUser } from '@/shared/data/Login/useAuthUser';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

function PaginaAdmin() {
  const { isLoading, isAuthenticated, isAdmin } = useAuthUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, isAdmin]);

  if (isLoading) return <div>Cargando...</div>;
  if (!isAdmin) return null;

  return (
    <div>
      <h1>Panel de Administración</h1>
      {/* Contenido solo para admins */}
    </div>
  );
}
```

### Ejemplo 3: Mostrar Info del Proveedor

```jsx
import { useAuthUser } from '@/shared/data/Login/useAuthUser';

function PerfilUsuario() {
  const { dbUser, provider, externalAccount, clerkUser } = useAuthUser();

  return (
    <div className="perfil">
      <img src={clerkUser?.imageUrl} alt="Avatar" />
      <h2>{dbUser?.nombre_completo}</h2>
      <p>Email: {dbUser?.email}</p>
      
      {/* Mostrar cómo se autenticó */}
      <div className="auth-info">
        {provider === 'google' && (
          <span>🔵 Autenticado con Google</span>
        )}
        {provider === 'facebook' && (
          <span>🔵 Autenticado con Facebook</span>
        )}
        {provider === 'email' && (
          <span>📧 Autenticado con Email</span>
        )}
      </div>

      {/* Info de cuenta externa */}
      {externalAccount && (
        <div>
          <p>Proveedor: {externalAccount.provider}</p>
          <img src={externalAccount.imageUrl} alt="Provider avatar" />
        </div>
      )}
    </div>
  );
}
```

### Ejemplo 4: Verificación de Roles en APIs

```javascript
// pages/api/admin/productos.js
import { getAuth } from '@clerk/nextjs/server';
import { hasRole } from '@/shared/data/Login';

export default async function handler(req, res) {
  const { userId } = getAuth(req);

  if (!userId) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  // Verificar si es admin
  const esAdmin = await hasRole(userId, 'admin');
  
  if (!esAdmin) {
    return res.status(403).json({ error: 'No autorizado' });
  }

  // Continuar con la lógica...
}
```

---

## 📚 API Reference

### Funciones Principales

#### `transformClerkUserData(clerkUser)`
Transforma los datos de Clerk al formato de Supabase.

```javascript
const userData = transformClerkUserData(clerkUser);
// Retorna: { clerk_user_id, nombre_completo, email, telefono, ... }
```

#### `syncUserWithDatabase(clerkUser)`
Sincroniza el usuario con Supabase (crea o actualiza).

```javascript
const usuario = await syncUserWithDatabase(clerkUser);
```

#### `getAuthenticatedUserData(clerkUserId)`
Obtiene los datos completos del usuario desde Supabase.

```javascript
const userData = await getAuthenticatedUserData(clerkUser.id);
// Retorna datos con rol incluido
```

#### `hasRole(clerkUserId, roleName)`
Verifica si el usuario tiene un rol específico.

```javascript
const esAdmin = await hasRole(userId, 'admin');
const esPropietario = await hasRole(userId, 'propietario');
```

#### `getAuthProvider(clerkUser)`
Obtiene el proveedor de autenticación usado.

```javascript
const provider = getAuthProvider(clerkUser);
// Retorna: 'google', 'facebook', 'email', etc.
```

#### `getExternalAccountInfo(clerkUser)`
Extrae información de la cuenta externa vinculada.

```javascript
const accountInfo = getExternalAccountInfo(clerkUser);
// Retorna: { provider, email, firstName, lastName, imageUrl }
```

---

## 🔗 Relaciones

Este módulo interactúa con:

- **Clerk** (Servicio externo de autenticación)
- [UsuarioModel](../../../backend/supabase/models/usuario/README.md) (Base de datos de usuarios)
- [RolesModel](../../../backend/supabase/models/roles/README.md) (Roles de usuario)

---

## 🛠️ Flujo de Autenticación

```
1. Usuario hace login en Clerk (Google/Facebook/Email)
   ↓
2. Clerk devuelve el objeto de usuario con datos
   ↓
3. syncUserWithDatabase() verifica si existe en Supabase
   ↓
4a. Si NO existe → Crea usuario con rol 'cliente'
4b. Si existe → Actualiza último_login
   ↓
5. getAuthenticatedUserData() obtiene datos completos + rol
   ↓
6. useAuthUser() hook proporciona datos a componentes
```

---

## ⚠️ Notas Importantes

1. **Clerk maneja la sesión**: No necesitas manejar tokens manualmente
2. **Sincronización automática**: El usuario se crea/actualiza en cada login
3. **Roles por defecto**: Los nuevos usuarios son 'cliente' automáticamente
4. **Seguridad**: Las claves de Clerk deben estar en `.env` (nunca en el código)

---

## 🎯 Casos de Uso

- ✅ Login con Google/Facebook
- ✅ Sincronización automática con base de datos
- ✅ Verificación de roles
- ✅ Protección de rutas
- ✅ Mostrar info del usuario en UI
- ✅ APIs protegidas por rol

---

## 📖 Recursos Adicionales

- [Documentación de Clerk](https://clerk.com/docs)
- [Modelo de Usuario](../../../backend/supabase/models/usuario/README.md)
- [Modelo de Roles](../../../backend/supabase/models/roles/README.md)
