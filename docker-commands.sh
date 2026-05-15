#!/bin/bash

# =========================================
# Docker Commands Helper - Paseo del Comercio
# =========================================

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuración
COMPOSE_FILE="docker-compose.simple.yml"
COMPOSE_DEV_FILE="docker-compose.simple.yml"
COMPOSE_TEST_FILE="docker-compose.test.yml"
COMPOSE_PROD_FILE="docker-compose.prod.yml"
SERVICE_NAME="app"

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
    echo "  dev     - Iniciar entorno de desarrollo (docker-compose.simple.yml)"
    echo "  test    - Iniciar entorno de pruebas (docker-compose.test.yml)"
    echo "  prod    - Iniciar entorno de producción (docker-compose.prod.yml)"
    echo "  build   - Construir imágenes"
    echo "  up      - Iniciar servicios simples"
    echo "  down    - Detener servicios"
    echo "  logs    - Ver logs"
    echo "  logsf   - Ver logs en tiempo real"
    echo "  shell   - Acceder al contenedor"
    echo "  exec    - Ejecutar comando"
    echo "  clean   - Limpiar recursos Docker"
    echo "  status  - Ver estado de servicios"
    echo "  help    - Mostrar esta ayuda"
    echo ""
}

check_docker() {
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker no está instalado${NC}"
        exit 1
    fi
    if ! docker compose version &> /dev/null; then
        if ! command -v docker-compose &> /dev/null; then
            echo -e "${RED}❌ Docker Compose no está instalado${NC}"
            exit 1
        else
            DOCKER_COMPOSE_CMD="docker-compose"
        fi
    else
        DOCKER_COMPOSE_CMD="docker compose"
    fi
    echo -e "${GREEN}✅ Docker y Docker Compose disponibles${NC}"
}

check_env_files() {
    if [ ! -f ".env.local" ] && [ ! -f ".env" ]; then
        echo -e "${YELLOW}⚠️  No se encontró .env.local${NC}"
        if [ -f ".env.docker" ]; then
            cp .env.docker .env.local
            echo -e "${GREEN}✅ .env.local creado desde .env.docker${NC}"
        else
            echo -e "${RED}❌ No se encontró .env.docker${NC}"
            exit 1
        fi
    fi
}

check_env_production() {
    if [ ! -f ".env.production" ] && [ ! -f ".env.production.local" ]; then
        echo -e "${RED}❌ No se encontró archivo .env.production${NC}"
        echo "Crea uno basado en .env.example o .env.docker"
        exit 1
    fi
}

# Comandos
cmd_dev() {
    print_header
    echo -e "${GREEN}🚀 Iniciando entorno de desarrollo...${NC}"
    check_docker
    check_env_files
    echo -e "${BLUE}📦 Construyendo imagen...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_DEV_FILE build
    echo -e "${BLUE}🚀 Iniciando servicios...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_DEV_FILE up
}

cmd_test() {
    print_header
    echo -e "${GREEN}🧪 Iniciando entorno de pruebas...${NC}"
    check_docker
    check_env_files
    echo -e "${BLUE}📦 Construyendo imagen...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_TEST_FILE build
    echo -e "${BLUE}🚀 Iniciando servicios...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_TEST_FILE up
}

cmd_prod() {
    print_header
    echo -e "${GREEN}🚀 Iniciando entorno de producción...${NC}"
    check_docker
    check_env_production
    echo -e "${BLUE}📦 Construyendo imagen...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_PROD_FILE build
    echo -e "${BLUE}🚀 Iniciando servicios...${NC}"
    $DOCKER_COMPOSE_CMD -f $COMPOSE_PROD_FILE up -d
    echo -e "${GREEN}✅ Producción iniciada en puerto 3012${NC}"
    echo -e "${BLUE}🌐 http://localhost:3012${NC}"
}

cmd_build() {
    print_header
    echo -e "${GREEN}🔨 Construyendo imágenes...${NC}"
    check_docker
    $DOCKER_COMPOSE_CMD -f $COMPOSE_DEV_FILE build
    echo -e "${GREEN}✅ Imágenes construidas${NC}"
}

cmd_up() {
    print_header
    echo -e "${GREEN}🚀 Iniciando servicios...${NC}"
    check_docker
    check_env_files
    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE up -d
    echo -e "${GREEN}✅ Servicios iniciados${NC}"
}

cmd_down() {
    print_header
    echo -e "${YELLOW}🛑 Deteniendo servicios...${NC}"
    check_docker
    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE down
    echo -e "${GREEN}✅ Servicios detenidos${NC}"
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
    check_docker
    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE logs
}

cmd_logsf() {
    print_header
    check_docker
    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE logs -f
}

cmd_shell() {
    print_header
    check_docker
    CONTAINER_ID=$($DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps -q $SERVICE_NAME 2>/dev/null)
    if [ -z "$CONTAINER_ID" ]; then
        echo -e "${RED}❌ El contenedor no está en ejecución${NC}"
        exit 1
    fi
    docker exec -it $CONTAINER_ID /bin/sh
}

cmd_exec() {
    check_docker
    CONTAINER_ID=$($DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps -q $SERVICE_NAME 2>/dev/null)
    if [ -z "$CONTAINER_ID" ]; then
        echo -e "${RED}❌ El contenedor no está en ejecución${NC}"
        exit 1
    fi
    if [ -z "$1" ]; then
        echo -e "${RED}❌ Debes especificar un comando${NC}"
        exit 1
    fi
    docker exec -it $CONTAINER_ID "$@"
}

cmd_clean() {
    print_header
    echo -e "${YELLOW}🧹 Limpiando recursos Docker...${NC}"
    check_docker
    read -p "¿Estás seguro? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE down 2>/dev/null || true
        docker container prune -f 2>/dev/null || true
        docker image prune -f 2>/dev/null || true
        docker volume prune -f 2>/dev/null || true
        docker network prune -f 2>/dev/null || true
        echo -e "${GREEN}✅ Limpieza completada${NC}"
    fi
}

cmd_status() {
    print_header
    check_docker
    $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE ps
}

# Manejo de comandos
case "$1" in
    "dev")    cmd_dev ;;
    "test")   cmd_test ;;
    "prod")   cmd_prod ;;
    "build")  cmd_build ;;
    "up")     cmd_up ;;
    "down")   cmd_down ;;
    "stop")   cmd_stop ;;
    "restart") cmd_restart ;;
    "logs")   cmd_logs ;;
    "logsf")  cmd_logsf ;;
    "shell")  cmd_shell ;;
    "exec")
        shift
        cmd_exec "$@"
        ;;
    "clean")  cmd_clean ;;
    "status") cmd_status ;;
    "help"|"") print_help ;;
    *)
        echo -e "${RED}❌ Comando desconocido: $1${NC}"
        print_help
        exit 1
        ;;
esac

exit 0
