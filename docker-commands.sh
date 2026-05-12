#!/bin/bash

# =========================================
# Docker Commands Helper - Paseo del Comercio
# =========================================
# Script para facilitar el uso de Docker Compose en el proyecto
#
# Uso: ./docker-commands.sh [comando]
#
# Comandos disponibles:
#   dev     - Iniciar entorno de desarrollo
#   build   - Construir imágenes
#   up      - Iniciar servicios
#   down    - Detener servicios
#   logs    - Ver logs
#   shell   - Acceder al contenedor
#   clean   - Limpiar contenedores e imágenes
#   help    - Mostrar esta ayuda
# =========================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuración
COMPOSE_FILE="docker-compose.simple.yml"
COMPOSE_DEV_FILE="docker-compose.simple.yml"
COMPOSE_TEST_FILE="docker-compose.test.yml"
COMPOSE_PROD_FILE="docker-compose.prod.yml"
SERVICE_NAME="app"
CONTAINER_NAME="paseo-del-comercio-dev"

# Funciones de ayuda
print_header() {
    echo -e "${BLUE}"
    echo "========================================"
    echo "Paseo del Comercio - Docker Helper"
    echo "========================================"
    echo -e "${NC}"
}

print_help() {
    print_header
    echo "Uso: $0 [comando]"
    echo ""
    echo "Comandos disponibles:"
    echo "  dev     - Iniciar entorno de desarrollo (hot reload)"
    echo "  test    - Iniciar entorno de pruebas (staging)"
    echo "  prod    - Iniciar entorno de producción"
    echo "  build   - Construir imágenes Docker"
    echo "  up      - Iniciar servicios"
    echo "  down    - Detener y eliminar servicios"
    echo "  stop    - Detener servicios sin eliminar"
    echo "  restart - Reiniciar servicios"
    echo "  logs    - Ver logs de los servicios"
    echo "  logsf   - Ver logs en tiempo real (follow)"
    echo "  shell   - Acceder a la shell del contenedor"
    echo "  exec    - Ejecutar comando en el contenedor"
    echo "  clean   - Limpiar contenedores, imágenes y volúmenes"
    echo "  status  - Ver estado de los servicios"
    echo "  test    - Ejecutar tests dentro del contenedor"
    echo "  help    - Mostrar esta ayuda"
    echo ""
    echo "Ejemplos:"
    echo "  $0 dev          # Iniciar desarrollo"
    echo "  $0 test         # Iniciar entorno de pruebas"
    echo "  $0 logsf        # Ver logs en tiempo real"
    echo "  $0 shell        # Acceder al contenedor"
    echo "  $0 exec npm test # Ejecutar tests"
    echo ""
}

# Función para verificar si Docker está instalado
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker no está instalado.${NC}"
        echo "Por favor, instala Docker: https://docs.docker.com/get-docker/"
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        # Verificar si docker compose plugin está disponible
        if ! docker compose version &> /dev/null; then
            echo -e "${RED}❌ Docker Compose no está instalado.${NC}"
            echo "Por favor, instala Docker Compose: https://docs.docker.com/compose/install/"
            exit 1
        else
            # Usar docker compose plugin
            DOCKER_COMPOSE_CMD="docker compose"
        fi
    else
        # Usar docker-compose standalone
        DOCKER_COMPOSE_CMD="docker-compose"
    fi

    echo -e "${GREEN}✅ Docker y Docker Compose están instalados${NC}"
}

# Función para verificar archivos de entorno
check_env_files() {
    if [ ! -f ".env.local" ] && [ ! -f ".env" ]; then
        echo -e "${YELLOW}⚠️  No se encontró archivo .env.local o .env${NC}"
        echo "Creando archivo .env.local desde .env.docker..."

        if [ -f ".env.docker" ]; then
            cp .env.docker .env.local
            echo -e "${GREEN}✅ Archivo .env.local creado${NC}"
            echo -e "${YELLOW}⚠️  IMPORTANTE: Edita .env.local con tus credenciales reales${NC}"
        else
            echo -e "${RED}❌ No se encontró .env.docker para crear .env.local${NC}"
            echo "Por favor, crea un archivo .env.local con las variables necesarias."
            exit 1
        fi
    fi
}

# Comandos
cmd_dev() {
    print_header
    echo -e "${GREEN}🚀 Iniciando entorno de desarrollo...${NC}"
    check_docker
    check_env_files

    echo -e "${BLUE}📦 Construyendo imagen de desarrollo...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_DEV_FILE build

    echo -e "${BLUE}🚀 Iniciando servicios de desarrollo...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_DEV_FILE up
}

cmd_prod() {
    print_header
    echo -e "${GREEN}🚀 Iniciando entorno de producción...${NC}"
    check_docker

    if [ ! -f ".env.production" ]; then
        echo -e "${RED}❌ No se encontró archivo .env.production${NC}"
        echo "Por favor, crea un archivo .env.production con las variables de producción."
        exit 1
    fi

    echo -e "${BLUE}📦 Construyendo imagen de producción...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_PROD_FILE build

    echo -e "${BLUE}🚀 Iniciando servicios de producción...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_PROD_FILE up -d

    echo -e "${GREEN}✅ Servicios de producción iniciados${NC}"
    echo -e "${BLUE}📊 Ver logs: $0 logs${NC}"
    echo -e "${BLUE}🌐 Aplicación disponible en: http://localhost:3000${NC}"
}

cmd_test() {
    print_header
    echo -e "${GREEN}🚀 Iniciando entorno de pruebas...${NC}"
    check_docker
    check_env_files

    echo -e "${BLUE}📦 Construyendo imagen de pruebas...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_TEST_FILE build

    echo -e "${BLUE}🚀 Iniciando servicios de pruebas...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_TEST_FILE up

    echo -e "${GREEN}✅ Servicios de pruebas iniciados${NC}"
    echo -e "${BLUE}📊 Ver logs: $0 logs${NC}"
    echo -e "${BLUE}🌐 Aplicación disponible en: http://localhost:3010${NC}"
}

cmd_build() {
    print_header
    echo -e "${GREEN}🔨 Construyendo imágenes Docker...${NC}"
    check_docker

    echo -e "${BLUE}📦 Construyendo imagen de desarrollo...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_DEV_FILE build

    echo -e "${BLUE}📦 Construyendo imagen de producción...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_PROD_FILE build

    echo -e "${GREEN}✅ Imágenes construidas exitosamente${NC}"
}

cmd_up() {
    print_header
    echo -e "${GREEN}🚀 Iniciando servicios...${NC}"
    check_docker
    check_env_files

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE up -d
    echo -e "${GREEN}✅ Servicios iniciados${NC}"
    echo -e "${BLUE}📊 Ver logs: $0 logs${NC}"
    echo -e "${BLUE}🌐 Aplicación disponible en: http://localhost:3000${NC}"
}

cmd_down() {
    print_header
    echo -e "${YELLOW}🛑 Deteniendo y eliminando servicios...${NC}"
    check_docker

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE down
    echo -e "${GREEN}✅ Servicios detenidos y eliminados${NC}"
}

cmd_stop() {
    print_header
    echo -e "${YELLOW}⏸️  Deteniendo servicios...${NC}"
    check_docker

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE stop
    echo -e "${GREEN}✅ Servicios detenidos${NC}"
}

cmd_restart() {
    print_header
    echo -e "${GREEN}🔄 Reiniciando servicios...${NC}"
    check_docker

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE restart
    echo -e "${GREEN}✅ Servicios reiniciados${NC}"
}

cmd_logs() {
    print_header
    echo -e "${BLUE}📋 Mostrando logs...${NC}"
    check_docker

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE logs
}

cmd_logsf() {
    print_header
    echo -e "${BLUE}📋 Mostrando logs en tiempo real...${NC}"
    check_docker

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE logs -f
}

cmd_shell() {
    print_header
    echo -e "${BLUE}🐚 Accediendo a la shell del contenedor...${NC}"
    check_docker

    CONTAINER_ID=$($DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps -q $SERVICE_NAME)

    if [ -z "$CONTAINER_ID" ]; then
        echo -e "${RED}❌ El contenedor no está en ejecución${NC}"
        echo "Inicia los servicios primero: $0 up"
        exit 1
    fi

    docker exec -it $CONTAINER_ID /bin/sh
}

cmd_exec() {
    print_header
    check_docker

    CONTAINER_ID=$($DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps -q $SERVICE_NAME)

    if [ -z "$CONTAINER_ID" ]; then
        echo -e "${RED}❌ El contenedor no está en ejecución${NC}"
        echo "Inicia los servicios primero: $0 up"
        exit 1
    fi

    if [ -z "$1" ]; then
        echo -e "${RED}❌ Debes especificar un comando para ejecutar${NC}"
        echo "Uso: $0 exec [comando]"
        exit 1
    fi

    echo -e "${BLUE}⚡ Ejecutando comando en el contenedor: $@${NC}"
    docker exec -it $CONTAINER_ID "$@"
}

cmd_clean() {
    print_header
    echo -e "${YELLOW}🧹 Limpiando recursos Docker...${NC}"
    check_docker

    read -p "¿Estás seguro de que quieres limpiar todos los recursos Docker? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${BLUE}🧹 Deteniendo servicios...${NC}"
        $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE down

        echo -e "${BLUE}🧹 Eliminando contenedores huérfanos...${NC}"
        docker container prune -f

        echo -e "${BLUE}🧹 Eliminando imágenes sin usar...${NC}"
        docker image prune -f

        echo -e "${BLUE}🧹 Eliminando volúmenes sin usar...${NC}"
        docker volume prune -f

        echo -e "${BLUE}🧹 Eliminando redes sin usar...${NC}"
        docker network prune -f

        echo -e "${GREEN}✅ Limpieza completada${NC}"
    else
        echo -e "${YELLOW}⚠️  Limpieza cancelada${NC}"
    fi
}

cmd_status() {
    print_header
    echo -e "${BLUE}📊 Estado de los servicios...${NC}"
    check_docker

    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps
}

cmd_test() {
    print_header
    echo -e "${BLUE}🧪 Ejecutando tests...${NC}"
    check_docker

    CONTAINER_ID=$($DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps -q $SERVICE_NAME)

    if [ -z "$CONTAINER_ID" ]; then
        echo -e "${YELLOW}⚠️  El contenedor no está en ejecución, iniciando temporalmente...${NC}"
        $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE up -d
        sleep 5
        CONTAINER_ID=$($DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps -q $SERVICE_NAME)

        echo -e "${BLUE}🧪 Ejecutando tests...${NC}"
        docker exec $CONTAINER_ID npm test

        echo -e "${BLUE}🛑 Deteniendo contenedor temporal...${NC}"
        $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE down
    else
        docker exec $CONTAINER_ID npm test
    fi
}

# Manejo de comandos
case "$1" in
    "dev")
        cmd_dev
        ;;
    "test")
        cmd_test
        ;;
    "prod")
        cmd_prod
        ;;
    "build")
        cmd_build
        ;;
    "up")
        cmd_up
        ;;
    "down")
        cmd_down
        ;;
    "stop")
        cmd_stop
        ;;
    "restart")
        cmd_restart
        ;;
    "logs")
        cmd_logs
        ;;
    "logsf")
        cmd_logsf
        ;;
    "shell")
        cmd_shell
        ;;
    "exec")
        shift
        cmd_exec "$@"
        ;;
    "clean")
        cmd_clean
        ;;
    "status")
        cmd_status
        ;;
    "test")
        cmd_test
        ;;
    "help"|"")
        print_help
        ;;
    *)
        echo -e "${RED}❌ Comando desconocido: $1${NC}"
        echo ""
        print_help
        exit 1
        ;;
esac

exit 0
