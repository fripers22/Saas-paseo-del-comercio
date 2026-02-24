# 🐳 Quick Start - Docker para Paseo del Comercio

## 🚀 Inicio Rápido (5 minutos)

### 1. Verificar que Docker esté instalado
```bash
docker --version
docker-compose --version  # o docker compose version
```

### 2. Preparar variables de entorno
```bash
# Copiar plantilla
cp .env.docker .env.local

# Editar con tus credenciales (IMPORTANTE)
nano .env.local
```


### 3. Iniciar la aplicación
```bash
# Opción A: Usar script helper (recomendado)
./docker-commands.sh dev

# Opción B: Usar npm scripts
npm run docker:dev

# Opción C: Comando directo
docker-compose -f docker-compose.simple.yml up
```

### 4. Acceder a la aplicación
- 🌐 **URL**: http://localhost:3000
- 🔄 **Hot reload**: Activado automáticamente
- 📝 **Logs**: Se muestran en la terminal

## 📋 Comandos Esenciales

### Desarrollo
```bash
# Iniciar desarrollo
./docker-commands.sh dev

# Ver logs en tiempo real
./docker-commands.sh logsf

# Acceder al contenedor (para debugging)
./docker-commands.sh shell

# Detener servicios
./docker-commands.sh down
```

### Producción
```bash
# Construir imagen de producción
./docker-commands.sh build

# Iniciar producción
./docker-commands.sh prod

# Ver estado
./docker-commands.sh status
```

### Utilidades
```bash
# Ejecutar tests
./docker-commands.sh exec npm test

# Limpiar recursos Docker
./docker-commands.sh clean

# Ver ayuda completa
./docker-commands.sh help
```

## 🔧 Configuración Mínima Requerida

Edita `.env.local` con estos valores **OBLIGATORIOS**:

```env
# Supabase (obtener de https://supabase.com/dashboard)
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon-aqui
SUPABASE_SERVICE_ROLE_KEY=tu-clave-service-role-aqui

# Legacy S3 (obtener del proveedor de almacenamiento)
AWS_ACCESS_KEY_ID=tu-access-key-id-aqui
AWS_SECRET_ACCESS_KEY=tu-secret-access-key-aqui
AWS_S3_BUCKET_NAME=paseocomercio

# Next.js
NODE_ENV=development
PORT=3000
```

## 🐛 Solución de Problemas Comunes

### 1. "Docker daemon not running"
```bash
# En Linux
sudo systemctl start docker
sudo systemctl enable docker

# Verificar estado
sudo systemctl status docker
```

### 2. "Port 3000 already in use"
```bash
# Cambiar puerto en docker-compose.simple.yml
# Buscar "3000:3000" y cambiar a "3001:3000"
# Luego acceder a http://localhost:3001
```

### 3. "Cannot find module"
```bash
# Reconstruir dependencias
./docker-commands.sh down
./docker-commands.sh build
./docker-commands.sh dev
```

### 4. "Permission denied" en node_modules
```bash
# Dar permisos
sudo chown -R $USER:$USER .
sudo chmod -R 755 .
```

## 📁 Estructura de Archivos

```
├── Dockerfile              # Producción optimizada
├── Dockerfile.dev          # Desarrollo con hot reload
├── docker-compose.yml      # Configuración principal
├── docker-compose.simple.yml # Configuración simplificada
├── docker-commands.sh      # Script helper (¡úsalo!)
├── .env.docker            # Plantilla de variables
└── QUICKSTART-DOCKER.md   # Este archivo
```

## 🎯 Flujo de Trabajo Recomendado

1. **Primer día**:
   ```bash
   cp .env.docker .env.local
   nano .env.local  # Configurar credenciales
   ./docker-commands.sh dev
   ```

2. **Desarrollo diario**:
   ```bash
   ./docker-commands.sh dev     # Iniciar
   # ... trabajar en el código ...
   ./docker-commands.sh logsf   # Ver logs
   ./docker-commands.sh down    # Detener al finalizar
   ```

3. **Testing**:
   ```bash
   ./docker-commands.sh exec npm test
   ./docker-commands.sh exec npm run test:watch
   ```

4. **Preparar para producción**:
   ```bash
   ./docker-commands.sh build
   ./docker-commands.sh prod
   ```

## 🔗 Recursos

- [Documentación de Docker](https://docs.docker.com/)
- [Next.js con Docker](https://nextjs.org/docs/deployment#docker-image)
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Storage S3-compatible](https://storage.example.com/)

## ❓ ¿Necesitas ayuda?

1. Verifica que Docker esté instalado y corriendo
2. Revisa que `.env.local` tenga las credenciales correctas
3. Ejecuta `./docker-commands.sh logs` para ver errores
4. Si persiste el problema, contacta al equipo de desarrollo

---

**¡Listo!** Tu entorno de desarrollo con Docker está configurado. 🎉

La aplicación se actualizará automáticamente cuando modifiques el código.
