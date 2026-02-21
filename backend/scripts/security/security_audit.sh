#!/bin/bash

# ============================================
# SCRIPT DE AUDITORÍA DE SEGURIDAD PARA VPS UBUNTU
# ============================================
# Autor: Sistema de Auditoría
# Descripción: Script para evaluar la seguridad básica de un servidor VPS Ubuntu
# Uso: sudo ./security_audit.sh [--full] [--report]
# ============================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variables
REPORT_FILE="/tmp/security_audit_report_$(date +%Y%m%d_%H%M%S).txt"
FULL_AUDIT=false
GENERATE_REPORT=false
CURRENT_DATE=$(date "+%Y-%m-%d %H:%M:%S")

# Funciones de utilidad
print_header() {
    echo -e "\n${BLUE}============================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}============================================${NC}"
}

print_success() {
    echo -e "${GREEN}[✓] $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}[!] $1${NC}"
}

print_error() {
    echo -e "${RED}[✗] $1${NC}"
}

log_to_report() {
    if [ "$GENERATE_REPORT" = true ]; then
        echo "$1" >> "$REPORT_FILE"
    fi
}

check_root() {
    if [ "$EUID" -ne 0 ]; then
        print_error "Este script requiere privilegios de root (sudo)"
        exit 1
    fi
}

# Inicializar reporte
init_report() {
    if [ "$GENERATE_REPORT" = true ]; then
        echo "==========================================" > "$REPORT_FILE"
        echo "REPORTE DE AUDITORÍA DE SEGURIDAD" >> "$REPORT_FILE"
        echo "Fecha: $CURRENT_DATE" >> "$REPORT_FILE"
        echo "Hostname: $(hostname)" >> "$REPORT_FILE"
        echo "Sistema: $(uname -a)" >> "$REPORT_FILE"
        echo "==========================================" >> "$REPORT_FILE"
        echo "" >> "$REPORT_FILE"
        print_success "Reporte iniciado: $REPORT_FILE"
    fi
}

# ============================================
# SECCIÓN 1: INFORMACIÓN DEL SISTEMA
# ============================================
check_system_info() {
    print_header "1. INFORMACIÓN DEL SISTEMA"
    log_to_report "=== 1. INFORMACIÓN DEL SISTEMA ==="

    echo -e "\n${YELLOW}Información básica:${NC}"
    log_to_report "Información básica:"

    # Información del sistema
    echo "Hostname: $(hostname)"
    log_to_report "Hostname: $(hostname)"

    echo "Sistema Operativo: $(lsb_release -d 2>/dev/null | cut -f2 || cat /etc/os-release | grep PRETTY_NAME | cut -d= -f2 | tr -d '\"')"
    log_to_report "Sistema Operativo: $(lsb_release -d 2>/dev/null | cut -f2 || cat /etc/os-release | grep PRETTY_NAME | cut -d= -f2 | tr -d '\"')"

    echo "Kernel: $(uname -r)"
    log_to_report "Kernel: $(uname -r)"

    echo "Arquitectura: $(uname -m)"
    log_to_report "Arquitectura: $(uname -m)"

    # Uptime
    uptime_info=$(uptime -p)
    echo "Uptime: $uptime_info"
    log_to_report "Uptime: $uptime_info"

    # Fecha y hora del sistema
    echo "Fecha/Hora Sistema: $(date)"
    log_to_report "Fecha/Hora Sistema: $(date)"

    # Hora de NTP
    if command -v timedatectl &> /dev/null; then
        ntp_status=$(timedatectl status | grep "NTP service" | cut -d: -f2 | xargs)
        echo "NTP sincronizado: $ntp_status"
        log_to_report "NTP sincronizado: $ntp_status"
    fi
}

# ============================================
# SECCIÓN 2: USUARIOS Y PERMISOS
# ============================================
check_users_and_permissions() {
    print_header "2. USUARIOS Y PERMISOS"
    log_to_report "=== 2. USUARIOS Y PERMISOS ==="

    # Usuarios con shell de login
    echo -e "\n${YELLOW}Usuarios con shell de login:${NC}"
    log_to_report "Usuarios con shell de login:"
    grep -E ":/bin/(bash|sh|zsh)" /etc/passwd | while read line; do
        echo "  $line"
        log_to_report "  $line"
    done

    # Usuarios con UID 0 (root)
    echo -e "\n${YELLOW}Usuarios con UID 0:${NC}"
    log_to_report "Usuarios con UID 0:"
    awk -F: '$3 == 0 {print $1}' /etc/passwd | while read user; do
        echo "  $user"
        log_to_report "  $user"
    done

    # Usuarios en grupo sudo
    echo -e "\n${YELLOW}Usuarios en grupo sudo:${NC}"
    log_to_report "Usuarios en grupo sudo:"
    getent group sudo | cut -d: -f4 | tr ',' '\n' | while read user; do
        echo "  $user"
        log_to_report "  $user"
    done

    # Contraseñas expiradas
    echo -e "\n${YELLOW}Verificando contraseñas expiradas:${NC}"
    log_to_report "Verificando contraseñas expiradas:"
    chage -l root 2>/dev/null | grep "Password expires" | grep -q "never"
    if [ $? -eq 0 ]; then
        print_success "Contraseña de root no expira"
        log_to_report "Contraseña de root no expira: OK"
    else
        print_warning "Contraseña de root tiene expiración"
        log_to_report "Contraseña de root tiene expiración: ADVERTENCIA"
    fi

    # Archivos con permisos SUID/SGID
    if [ "$FULL_AUDIT" = true ]; then
        echo -e "\n${YELLOW}Buscando archivos SUID/SGID:${NC}"
        log_to_report "Archivos SUID/SGID encontrados:"
        find / -type f \( -perm -4000 -o -perm -2000 \) 2>/dev/null | head -20 | while read file; do
            echo "  $file"
            log_to_report "  $file"
        done
    fi
}

# ============================================
# SECCIÓN 3: SERVICIOS Y PUERTOS
# ============================================
check_services_and_ports() {
    print_header "3. SERVICIOS Y PUERTOS"
    log_to_report "=== 3. SERVICIOS Y PUERTOS ==="

    # Servicios activos
    echo -e "\n${YELLOW}Servicios activos:${NC}"
    log_to_report "Servicios activos:"
    systemctl list-units --type=service --state=running --no-pager | head -20 | while read line; do
        echo "  $line"
        log_to_report "  $line"
    done

    # Puertos abiertos
    echo -e "\n${YELLOW}Puertos abiertos:${NC}"
    log_to_report "Puertos abiertos:"

    if command -v ss &> /dev/null; then
        ss -tulpn | head -20 | while read line; do
            echo "  $line"
            log_to_report "  $line"
        done
    elif command -v netstat &> /dev/null; then
        netstat -tulpn | head -20 | while read line; do
            echo "  $line"
            log_to_report "  $line"
        done
    fi

    # Verificar servicios innecesarios
    echo -e "\n${YELLOW}Servicios comúnmente innecesarios:${NC}"
    log_to_report "Servicios comúnmente innecesarios:"

    unnecessary_services=("bluetooth" "cups" "avahi-daemon" "rpcbind")
    for service in "${unnecessary_services[@]}"; do
        if systemctl is-active --quiet "$service" 2>/dev/null; then
            print_warning "Servicio $service está activo"
            log_to_report "Servicio $service está activo: ADVERTENCIA"
        fi
    done
}

# ============================================
# SECCIÓN 4: CONFIGURACIÓN SSH
# ============================================
check_ssh_config() {
    print_header "4. CONFIGURACIÓN SSH"
    log_to_report "=== 4. CONFIGURACIÓN SSH ==="

    if [ ! -f /etc/ssh/sshd_config ]; then
        print_error "Archivo sshd_config no encontrado"
        log_to_report "Archivo sshd_config no encontrado: ERROR"
        return
    fi

    echo -e "\n${YELLOW}Configuración SSH actual:${NC}"
    log_to_report "Configuración SSH actual:"

    # Parámetros importantes
    ssh_params=(
        "PermitRootLogin"
        "PasswordAuthentication"
        "PermitEmptyPasswords"
        "X11Forwarding"
        "AllowUsers"
        "AllowGroups"
        "DenyUsers"
        "DenyGroups"
        "Protocol"
        "MaxAuthTries"
        "ClientAliveInterval"
    )

    for param in "${ssh_params[@]}"; do
        value=$(grep -i "^$param" /etc/ssh/sshd_config 2>/dev/null | tail -1 | awk '{print $2}')
        if [ -n "$value" ]; then
            echo "  $param: $value"
            log_to_report "  $param: $value"

            # Verificaciones de seguridad
            case $param in
                "PermitRootLogin")
                    if [ "$value" != "no" ] && [ "$value" != "prohibit-password" ]; then
                        print_warning "Root login permitido: $value"
                        log_to_report "  Root login permitido: $value - ADVERTENCIA"
                    fi
                    ;;
                "PasswordAuthentication")
                    if [ "$value" != "no" ]; then
                        print_warning "Autenticación por contraseña habilitada"
                        log_to_report "  Autenticación por contraseña habilitada - ADVERTENCIA"
                    fi
                    ;;
                "Protocol")
                    if [[ ! "$value" =~ "2" ]]; then
                        print_error "SSH Protocol 1 detectado (inseguro)"
                        log_to_report "  SSH Protocol 1 detectado - ERROR"
                    fi
                    ;;
            esac
        fi
    done

    # Verificar intentos fallidos de SSH
    echo -e "\n${YELLOW}Intentos fallidos de SSH (últimas 24h):${NC}"
    log_to_report "Intentos fallidos de SSH (últimas 24h):"
    failed_attempts=$(grep "Failed password" /var/log/auth.log 2>/dev/null | grep "$(date +'%b %e')" | wc -l)
    echo "  Intentos: $failed_attempts"
    log_to_report "  Intentos: $failed_attempts"

    if [ "$failed_attempts" -gt 10 ]; then
        print_warning "Muchos intentos fallidos de SSH detectados"
        log_to_report "  Muchos intentos fallidos - ADVERTENCIA"
    fi
}

# ============================================
# SECCIÓN 5: FIREWALL Y RED
# ============================================
check_firewall_and_network() {
    print_header "5. FIREWALL Y RED"
    log_to_report "=== 5. FIREWALL Y RED ==="

    # Verificar UFW
    if command -v ufw &> /dev/null; then
        ufw_status=$(ufw status 2>/dev/null | grep -i status)
        echo -e "\n${YELLOW}Estado UFW:${NC} $ufw_status"
        log_to_report "Estado UFW: $ufw_status"

        if echo "$ufw_status" | grep -qi "active"; then
            print_success "UFW está activo"
            log_to_report "UFW activo: OK"

            # Mostrar reglas
            echo -e "\n${YELLOW}Reglas UFW:${NC}"
            log_to_report "Reglas UFW:"
            ufw status numbered 2>/dev/null | tail -n +4 | while read rule; do
                if [ -n "$rule" ]; then
                    echo "  $rule"
                    log_to_report "  $rule"
                fi
            done
        else
            print_warning "UFW no está activo"
            log_to_report "UFW no activo: ADVERTENCIA"
        fi
    else
        print_warning "UFW no instalado"
        log_to_report "UFW no instalado: ADVERTENCIA"
    fi

    # Verificar iptables
    echo -e "\n${YELLOW}Reglas iptables:${NC}"
    log_to_report "Reglas iptables:"
    iptables -L -n 2>/dev/null | head -30 | while read line; do
        echo "  $line"
        log_to_report "  $line"
    done

    # Configuración de red
    echo -e "\n${YELLOW}Configuración de red:${NC}"
    log_to_report "Configuración de red:"

    # Interfaces de red
    ip -br addr show | while read line; do
        echo "  $line"
        log_to_report "  $line"
    done
}

# ============================================
# SECCIÓN 6: ACTUALIZACIONES Y PARCHES
# ============================================
check_updates_and_patches() {
    print_header "6. ACTUALIZACIONES Y PARCHES"
    log_to_report "=== 6. ACTUALIZACIONES Y PARCHES ==="

    # Última actualización
    echo -e "\n${YELLOW}Última actualización del sistema:${NC}"
    log_to_report "Última actualización del sistema:"

    if [ -f /var/log/apt/history.log ]; then
        last_update=$(grep "Start-Date:" /var/log/apt/history.log | tail -1)
        echo "  $last_update"
        log_to_report "  $last_update"
    fi

    # Actualizaciones pendientes
    echo -e "\n${YELLOW}Verificando actualizaciones pendientes:${NC}"
    log_to_report "Verificando actualizaciones pendientes:"

    apt update > /dev/null 2>&1
    updates=$(apt list --upgradable 2>/dev/null | grep -v "Listing..." | wc -l)

    if [ "$updates" -eq 0 ]; then
        print_success "Sistema actualizado"
        log_to_report "Sistema actualizado: OK"
    else
        print_warning "$updates actualizaciones pendientes"
        log_to_report "$updates actualizaciones pendientes: ADVERTENCIA"

        if [ "$FULL_AUDIT" = true ]; then
            echo -e "\n${YELLOW}Actualizaciones disponibles:${NC}"
            log_to_report "Actualizaciones disponibles:"
            apt list --upgradable 2>/dev/null | grep -v "Listing..." | head -10 | while read pkg; do
                echo "  $pkg"
                log_to_report "  $pkg"
            done
        fi
    fi

    # Verificar actualizaciones de seguridad automáticas
    if [ -f /etc/apt/apt.conf.d/50unattended-upgrades ]; then
        auto_security=$(grep -i "security" /etc/apt/apt.conf.d/50unattended-upgrades | grep -i "true" | head -1)
        if [ -n "$auto_security" ]; then
            print_success "Actualizaciones de seguridad automáticas configuradas"
            log_to_report "Actualizaciones de seguridad automáticas: OK"
        else
            print_warning "Actualizaciones de seguridad automáticas no configuradas"
            log_to_report "Actualizaciones de seguridad automáticas no configuradas: ADVERTENCIA"
        fi
    fi
}

# ============================================
# SECCIÓN 7: LOGS Y MONITOREO
# ============================================
check_logs_and_monitoring() {
    print_header "7. LOGS Y MONITOREO"
    log_to_report "=== 7. LOGS Y MONITOREO ==="

    # Verificar si logrotate está activo
    echo -e "\n${YELLOW}Configuración de logs:${NC}"
    log_to_report "Configuración de logs:"

    if systemctl is-active --quiet logrotate.timer 2>/dev/null; then
        print_success "Logrotate activo"
        log_to_report "Logrotate activo: OK"
    else
        print_warning "Logrotate no activo"
        log_to_report "Logrotate no activo: ADVERTENCIA"
    fi

    # Tamaño de logs importantes
    echo -e "\n${YELLOW}Tamaño de logs importantes:${NC}"
    log_to_report "Tamaño de logs importantes:"

    important_logs=(
        "/var/log/auth.log"
        "/var/log/syslog"
        "/var/log/kern.log"
        "/var/log/apt/history.log"
        "/var/log/fail2ban.log"
    )

    for log in "${important_logs[@]}"; do
        if [ -f "$log" ]; then
            size=$(du -h "$log" 2>/dev/null | cut -f1)
            echo "  $log: $size"
            log_to_report "  $log: $size"
        fi
    done

    # Verificar fail2ban
    if systemctl is-active --quiet fail2ban 2>/dev/null; then
        print_success "Fail2ban activo"
        log_to_report "Fail2ban activo: OK"
    else
        print_warning "Fail2ban no activo"
        log_to_report "Fail2ban no activo: ADVERTENCIA"
    fi
}

# ============================================
# SECCIÓN 8: ARCHIVOS Y PERMISOS CRÍTICOS
# ============================================
check_critical_files() {
    print_header "8. ARCHIVOS Y PERMISOS CRÍTICOS"
    log_to_report "=== 8. ARCHIVOS Y PERMISOS CRÍTICOS ==="

    # Archivos críticos y sus permisos recomendados
    critical_files=(
        "/etc/passwd:644"
        "/etc/shadow:640"
        "/etc/group:644"
        "/etc/sudoers:440"
        "/etc/ssh/sshd_config:600"
        "/etc/crontab:644"
    )

    echo -e "\n${YELLOW}Verificando permisos de archivos críticos:${NC}"
    log_to_report "Verificando permisos de archivos críticos:"

    for file_spec in "${critical_files[@]}"; do
        file=$(echo "$file_spec" | cut -d: -f1)
        expected_perm=$(echo "$file_spec" | cut -d: -f2)

        if [ -f "$file" ]; then
            actual_perm=$(stat -c "%a" "$file" 2>/dev/null)
            if [ "$actual_perm" = "$expected_perm" ]; then
                echo "  $file: $actual_perm ✓"
                log_to_report "  $file: $actual_perm - OK"
            else
                print_warning "$file: permisos $actual_perm (esperado: $expected_perm)"
                log_to_report "  $file: permisos $actual_perm (esperado: $expected_perm) - ADVERTENCIA"
            fi
        fi
    done

    # Archivos de cron
    echo -e "\n${YELLOW}Tareas cron de usuarios:${NC}"
    log_to_report "Tareas cron de usuarios:"

    for user in $(cut -d: -f1 /etc/passwd); do
        user_cron=$(crontab -l -u "$user" 2>/dev/null)
        if [ -n "$user_cron" ]; then
            echo "  Usuario $user tiene tareas cron"
            log_to_report "  Usuario $user tiene tareas cron"
            if [ "$FULL_AUDIT" = true ]; then
                echo "$user_cron" | while read line; do
                    echo "    $line"
                    log_to_report "    $line"
                done
            fi
        fi
    done
}

# ============================================
# SECCIÓN 9: RESUMEN Y RECOMENDACIONES
# ============================================
generate_summary() {
    print_header "9. RESUMEN Y RECOMENDACIONES"
    log_to_report "=== 9. RESUMEN Y RECOMENDACIONES ==="

    echo -e "\n${YELLOW}Resumen de la auditoría:${NC}"
    log_to_report "Resumen de la auditoría:"

    echo "1. Revisar usuarios con privilegios elevados"
    log_to_report "1. Revisar usuarios con privilegios elevados"
    echo "2. Asegurar que solo servicios necesarios estén corriendo"
    log_to_report "2. Asegurar que solo servicios necesarios estén corriendo"
    echo "3. Configurar SSH con autenticación por clave y deshabilitar root login"
    log_to_report "3. Configurar SSH con autenticación por clave y deshabilitar root login"
    echo "4. Activar y configurar firewall (UFW)"
    log_to_report "4. Activar y configurar firewall (UFW)"
    echo "5. Mantener el sistema actualizado"
    log_to_report "5. Mantener el sistema actualizado"
    echo "6. Configurar fail2ban para protección contra fuerza bruta"
    log_to_report "6. Configurar fail2ban para protección contra fuerza bruta"
    echo "7. Monitorear logs regularmente"
    log_to_report "7. Monitorear logs regularmente"
    echo "8. Verificar permisos de archivos críticos"
    log_to_report "8. Verificar permisos de archivos críticos"

    echo -e "\n${YELLOW}Próximos pasos recomendados:${NC}"
    log_to_report "Próximos pasos recomendados:"

    echo "1. Ejecutar auditoría completa: sudo ./security_audit.sh --full --report"
    log_to_report "1. Ejecutar auditoría completa: sudo ./security_audit.sh --full --report"
    echo "2. Instalar y configurar herramientas adicionales:"
    echo "   - Lynis: sudo apt install lynis && sudo lynis audit system"
    log_to_report "2. Instalar y configurar herramientas adicionales:"
    log_to_report "   - Lynis: sudo apt install lynis && sudo lynis audit system"
    echo "   - Rkhunter: sudo apt install rkhunter && sudo rkhunter --check"
    log_to_report "   - Rkhunter: sudo apt install rkhunter && sudo rkhunter --check"
    echo "3. Realizar escaneo de puertos: sudo nmap -sS -sV -O localhost"
    log_to_report "3. Realizar escaneo de puertos: sudo nmap -sS -sV -O localhost"
    echo "4. Revisar y aplicar hardening según CIS benchmarks"
    log_to_report "4. Revisar y aplicar hardening según CIS benchmarks"

    if [ "$GENERATE_REPORT" = true ]; then
        echo -e "\n${GREEN}Reporte completo guardado en: $REPORT_FILE${NC}"
        echo "Puedes revisarlo con: cat $REPORT_FILE | less"
    fi
}

# ============================================
# FUNCIÓN PRINCIPAL
# ============================================
main() {
    # Parsear argumentos
    for arg in "$@"; do
        case $arg in
            --full)
                FULL_AUDIT=true
                shift
                ;;
            --report)
                GENERATE_REPORT=true
                shift
                ;;
            -h|--help)
                echo "Uso: sudo $0 [--full] [--report]"
                echo ""
                echo "Opciones:"
                echo "  --full     Ejecutar auditoría completa (más detallada)"
                echo "  --report   Generar reporte en archivo"
                echo "  -h, --help Mostrar esta ayuda"
                exit 0
                ;;
        esac
    done

    # Verificar root
    check_root

    # Inicializar reporte
    init_report

    # Ejecutar todas las verificaciones
    check_system_info
    check_users_and_permissions
    check_services_and_ports
    check_ssh_config
    check_firewall_and_network
    check_updates_and_patches
    check_logs_and_monitoring
    check_critical_files
    generate_summary

    echo -e "\n${GREEN}Auditoría completada exitosamente!${NC}"
    log_to_report "Auditoría completada exitosamente!"
}

# Ejecutar función principal
main "$@"
