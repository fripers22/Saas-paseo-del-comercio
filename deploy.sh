#!/bin/bash

# Script de despliegue para servidor
# Uso: bash deploy.sh

echo "🚀 Iniciando despliegue..."

# 1. Verificar Node.js
echo "📌 Verificando versión de Node.js..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Se requiere Node.js 18 o superior. Versión actual: $(node -v)"
    exit 1
fi
echo "✅ Node.js $(node -v)"

# 2. Verificar variables de entorno
echo "📌 Verificando variables de entorno..."
if [ ! -f .env ]; then
    echo "❌ Error: Archivo .env no encontrado"
    echo "📝 Crea el archivo .env basado en .env.example"
    exit 1
fi

# Variables requeridas
REQUIRED_VARS=(
    "NEXT_PUBLIC_SUPABASE_URL"
    "NEXT_PUBLIC_SUPABASE_ANON_KEY"
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"
    "CLERK_SECRET_KEY"
)

for var in "${REQUIRED_VARS[@]}"; do
    if ! grep -q "^$var=" .env || grep -q "^$var=$" .env || grep -q "^$var=.*tu_.*_aqui" .env; then
        echo "❌ Error: Variable $var no está configurada correctamente en .env"
        exit 1
    fi
done
echo "✅ Variables de entorno configuradas"

# 3. Limpiar instalaciones previas
echo "📌 Limpiando instalaciones previas..."
rm -rf node_modules
rm -rf .next
echo "✅ Limpieza completada"

# 4. Instalar dependencias
echo "📌 Instalando dependencias..."
npm install --production=false
if [ $? -ne 0 ]; then
    echo "❌ Error al instalar dependencias"
    exit 1
fi
echo "✅ Dependencias instaladas"

# 5. Build de producción
echo "📌 Construyendo aplicación..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Error en el build"
    exit 1
fi
echo "✅ Build completado"

# 6. Verificar build
if [ ! -d ".next" ]; then
    echo "❌ Error: Directorio .next no fue creado"
    exit 1
fi
echo "✅ Build verificado"

echo ""
echo "✨ Despliegue completado exitosamente"
echo ""
echo "Para iniciar la aplicación ejecuta:"
echo "  npm start"
echo ""
echo "La aplicación estará disponible en http://localhost:3000"
