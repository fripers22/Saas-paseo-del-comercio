# Docker Setup - Paseo del Comercio

Este documento describe cómo configurar y ejecutar la aplicación Paseo del Comercio usando Docker y Docker Compose.

## 📋 Requisitos Previos

- **Docker**: Versión 20.10 o superior
- **Docker Compose**: Versión 2.0 o superior
- **Node.js**: 20.9 o superior (solo para desarrollo local opcional)

### Verificar instalación:
```bash
docker --version
docker-compose --version  # o docker compose version
```

## 🚀 Configuración Rápida

### 1. Clonar el repositorio
```bash
git clone <repo-url>
cd paseo-del-comercio
```

### 2. Configurar variables de entorno
```bash
# Copiar el archivo de ejemplo
cp .env.docker .env.local

# Editar .env.local con tus credenciales reales
nano .env.local  # o tu editor favorito
```

### 3. Iniciar el entorno de desarrollo
```bash
# Usar el script helper (recomendado)
./docker-commands.sh dev

# O manualmente
docker-compose -f docker-compose.dev.yml up
```

### 4. Acceder a la aplicación
- **URL**: http://localhost:3000
- **Hot reload**: Los cambios en el código se reflejan automáticamente


## 📁 Estructura de Archivos Docker

```
paseo-del-comercio/
├── Dockerfile              # Para producción (multi-stage build)
├── Dockerfile.dev          # Para desarrollo (hot reload)
├── docker-compose.yml      # Configuración principal
├── docker-compose.dev.yml  # Configuración de desarrollo
├── docker-compose.prod.yml # Configuración de producción
├── docker-compose.override.yml # Overrides para desarrollo
├── .dockerignore          # Archivos a ignorar en Docker
├── .env.docker            # Plantilla de variables de entorno
└── docker-commands.sh     # Script helper para comandos comunes
```

## 🛠️ Comandos Disponibles

### Usando el script helper (recomendado):
```bash
./docker-commands.sh [comando]
```

### Comandos principales:


| Comando | Descripción | Equivalente manual |
|---------|-------------|-------------------|
| `./docker-commands.sh dev` | Iniciar desarrollo con hot reload | `docker-compose -f docker-compose.dev.yml up` |
| `./docker-commands.sh prod` | Iniciar entorno de producción | `docker-compose -f docker-compose.prod.yml up -d` |
| `./docker-commands.sh build` | Construir todas las imágenes | `docker-compose build` |
| `./docker-commands.sh up` | Iniciar servicios | `docker-compose up -d` |
| `./docker-commands.sh down` | Detener y eliminar servicios | `docker-compose down` |
| `./docker-commands.sh logs` | Ver logs | `docker-compose logs` |
| `./docker-commands.sh logsf` | Ver logs en tiempo real | `docker-compose logs -f` |
| `./docker-commands.sh shell` | Acceder al contenedor | `docker exec -it paseo-del-comercio-dev /bin/sh` |
| `./docker-commands.sh exec npm test` | Ejecutar comando en contenedor | `docker exec paseo-del-comercio-dev npm test` |
| `./docker-commands.sh clean` | Limpiar recursos Docker | Varios comandos de limpieza |
| `./docker-commands.sh status` | Ver estado de servicios | `docker-compose ps` |
| `./docker-commands.sh help` | Mostrar ayuda | - |

### Comandos manuales comunes:
```bash
# Desarrollo
docker-compose -f docker-compose.dev.yml up
docker-compose -f docker-compose.dev.yml down

# Producción
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml down

# Construir imágenes
docker-compose -f docker-compose.dev.yml build
docker-compose -f docker-compose.prod.yml build

# Ver logs específicos
docker-compose logs app
docker-compose logs -f --tail=100 app
```

## 🔧 Configuración de Variables de Entorno

### Variables obligatorias:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Legacy S3 Storage
AWS_ACCESS_KEY_ID=your-access-key-id-here
AWS_SECRET_ACCESS_KEY=your-secret-access-key-here
AWS_S3_BUCKET_NAME=paseocomercio
S3_ENDPOINT_URL=https://legacy-storage.example.com

# Next.js
NODE_ENV=development  # o production
PORT=3000
```

### Archivos de entorno:
- **`.env.docker`**: Plantilla con todas las variables (NO usar directamente)
- **`.env.local`**: Para desarrollo (gitignored)
- **`.env.production`**: Para producción (gitignored)

## 🐳 Imágenes Docker

### Imagen de desarrollo (`Dockerfile.dev`):
- Basada en `node:20-alpine`
- Hot reload habilitado
- Volúmenes montados para desarrollo
- Comando: `npm run dev`

### Imagen de producción (`Dockerfile`):
- Multi-stage build
- Build optimizado con `output: "standalone"`
- Imagen final minimalista
- Usuario no-root para seguridad
- Comando: `node server.js`

## 🔄 Flujo de Trabajo de Desarrollo

### 1. Desarrollo local con Docker:
```bash
# Iniciar entorno
./docker-commands.sh dev

# En otra terminal, ejecutar tests
./docker-commands.sh exec npm test

# Acceder al contenedor para debugging
./docker-commands.sh shell

# Ver logs en tiempo real
./docker-commands.sh logsf
```

### 2. Construir para producción:
```bash
# Construir imagen de producción
./docker-commands.sh build

# Probar localmente
./docker-commands.sh prod

# Verificar que funciona
curl http://localhost:3000/api/health
```

### 3. Desplegar en servidor:
```bash
# En el servidor
git pull origin main
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml logs -f
```

## 🧪 Testing con Docker

```bash
# Ejecutar todos los tests
./docker-commands.sh exec npm test

# Ejecutar tests en modo watch
./docker-commands.sh exec npm run test:watch

# Ejecutar tests con cobertura
./docker-commands.sh exec npm run test:coverage

# Ejecutar tests específicos
./docker-commands.sh exec npm test -- --run tests/unit
```

## 🔍 Troubleshooting

### Problemas comunes:

1. **"Port already in use"**:
   ```bash
   # Verificar qué proceso usa el puerto 3000
   sudo lsof -i :3000
   
   # O usar un puerto diferente
   # Editar docker-compose.dev.yml y cambiar "3000:3000" a "3001:3000"
   ```

2. **"Cannot find module"**:
   ```bash
   # Reconstruir la imagen
   ./docker-commands.sh down
   ./docker-commands.sh build
   ./docker-commands.sh up
   ```

3. **"Hot reload not working"**:
   ```bash
   # Asegurarse de que los volúmenes están montados correctamente
   docker-compose -f docker-compose.dev.yml config
   
   # Verificar permisos
   ls -la node_modules/
   ```

4. **"Out of memory"**:
   ```bash
   # Aumentar memoria de Docker
   # En Docker Desktop: Preferences → Resources → Memory
   
   # Limpiar cache
   docker system prune -a
   ```

### Comandos de diagnóstico:
```bash
# Ver información del contenedor
docker inspect paseo-del-comercio-dev

# Ver uso de recursos
docker stats paseo-del-comercio-dev

# Ver procesos dentro del contenedor
docker top paseo-del-comercio-dev

# Copiar archivos desde/hacia el contenedor
docker cp paseo-del-comercio-dev:/app/logs/ ./local-logs/
docker cp ./config.json paseo-del-comercio-dev:/app/config.json
```

## 📦 Despliegue en Producción

### 1. Preparar el servidor:
```bash
# Instalar Docker y Docker Compose
sudo apt update
sudo apt install docker.io docker-compose

# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Clonar el repositorio
git clone <repo-url> /opt/paseo-del-comercio
cd /opt/paseo-del-comercio
```

### 2. Configurar producción:
```bash
# Crear archivo de entorno de producción
cp .env.docker .env.production
nano .env.production  # Configurar con valores reales de producción

# Construir y ejecutar
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Verificar que está funcionando
curl http://localhost:3000
docker-compose -f docker-compose.prod.yml logs
```

### 3. Configurar reverse proxy (Nginx):
```nginx
server {
    listen 80;
    server_name tudominio.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 4. Actualizar la aplicación:
```bash
# Script de actualización (guardar como update.sh)
#!/bin/bash
cd /opt/paseo-del-comercio
git pull origin main
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml logs -f --tail=100
```

## 🔒 Consideraciones de Seguridad

1. **Nunca commits credenciales**:
   - `.env.local` y `.env.production` están en `.gitignore`
   - Usar secretos de Docker o variables de entorno del servidor en producción

2. **Usuario no-root**:
   - La imagen de producción ejecuta como usuario `nextjs` (UID 1001)

3. **Health checks**:
   - La configuración de producción incluye health checks
   - Endpoint: `GET /api/health`

4. **Logging**:
   - Logs rotativos (10MB máximo, 3 archivos)
   - Nivel de logs configurable por variable de entorno

## 🚢 Integración Continua (CI/CD)

### Ejemplo de GitHub Actions (`.github/workflows/docker.yml`):
```yaml
name: Build and Push Docker Image

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
      
    - name: Login to DockerHub
      uses: docker/login-action@v2
      with:
        username: ${{ secrets.DOCKER_USERNAME }}
        password: ${{ secrets.DOCKER_PASSWORD }}
        
    - name: Build and push
      uses: docker/build-push-action@v4
      with:
        context: .
        file: ./Dockerfile
        push: true
        tags: |
          yourusername/paseo-del-comercio:latest
          yourusername/paseo-del-comercio:${{ github.sha }}
```

## 📚 Recursos Adicionales

- [Documentación oficial de Docker](https://docs.docker.com/)
- [Documentación de Docker Compose](https://docs.docker.com/compose/)
- [Next.js con Docker](https://nextjs.org/docs/deployment#docker-image)
- [Best practices para Docker](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)

## 🤝 Soporte

Si encuentras problemas:
1. Verifica que Docker y Docker Compose estén instalados correctamente
2. Revisa los logs con `./docker-commands.sh logs`
3. Asegúrate de que las variables de entorno estén configuradas
4. Consulta la sección de troubleshooting

Para ayuda adicional, contacta al equipo de desarrollo.
```

Ahora vamos a probar que todo funcione correctamente construyendo la imagen de desarrollo:
