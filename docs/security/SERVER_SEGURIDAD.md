# Guía de Hardening y Rescate para Servidores VPS (Ubuntu/Debian)

*Documentación viva basada en experiencia real de recuperación de servidores*

## 📋 Tabla de Contenidos
1. [Filosofía y Principios](#-filosofía-y-principios)
2. [Configuración Inicial Crítica](#-configuración-inicial-crítica)
3. [Acceso SSH Seguro](#-acceso-ssh-seguro)
4. [Firewall (UFW) Esencial](#-firewall-ufw-esencial)
5. [Gestión de Usuarios y Autenticación](#-gestión-de-usuarios-y-autenticación)
6. [Protección con Fail2ban](#-protección-con-fail2ban)
7. [Auditoría y Hardening del Sistema](#-auditoría-y-hardening-del-sistema)
8. [Procedimientos de Emergencia](#-procedimientos-de-emergencia)
9. [Checklist de Seguridad](#-checklist-de-seguridad)
10. [Comandos de Referencia Rápida](#-comandos-de-referencia-rápida)

## 🧠 Filosofía y Principios


### Principios Clave
1. **Defensa en profundidad**: Múltiples capas de seguridad
2. **Mínimo privilegio**: Cada usuario solo tiene lo necesario
3. **Acceso individual**: Nunca compartir cuentas entre administradores
4. **Claves sobre contraseñas**: SSH con claves, contraseñas solo para emergencias
5. **Documentar todo**: Cada cambio debe ser registrado

### Postura de Seguridad por Defecto
- Todo denegado → Permitir solo lo explícitamente necesario
- Puertos no estándar para servicios críticos
- Monitorización y logging activos
- Backup de configuraciones antes de cambios

## 🚀 Configuración Inicial Crítica

### Después de la Instalación del Sistema
```bash
# 1. Actualizar sistema base
sudo apt update && sudo apt upgrade -y

# 2. Instalar herramientas esenciales
sudo apt install -y ufw fail2ban lynis

# 3. Hacer copia de seguridad inicial de configuraciones críticas
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.original
```

## 🔐 Acceso SSH Seguro

### Configuración de sshd_config
Editar `/etc/ssh/sshd_config` con estas líneas:

```bash
# PUERTO Y ACCESO
Port 2222                      # Puerto no estándar
PermitRootLogin no             # Nunca permitir root directo
AllowUsers usuario1 usuario2   # Solo usuarios autorizados

# AUTENTICACIÓN
PubkeyAuthentication yes       # Habilitar claves SSH
PasswordAuthentication no      # Deshabilitar contraseñas (una vez claves funcionen)
KbdInteractiveAuthentication no

# SEGURIDAD DE SESIÓN
MaxAuthTries 3                 # Intentos máximos
ClientAliveInterval 300        # Desconectar inactivos (5 min)
ClientAliveCountMax 2
AllowTcpForwarding no          # Deshabilitar si no se necesita
AllowAgentForwarding no        # Deshabilitar si no se necesita
X11Forwarding no               # Deshabilitar si no se necesita

# LOGGING
LogLevel VERBOSE              # Logs detallados
```

### Solucionar Problema de Socket Activation
Problema: SSH sigue escuchando en puerto 22 aunque configurado en 2222.

```bash
# Deshabilitar completamente el socket activation
sudo systemctl stop ssh.socket
sudo systemctl disable ssh.socket
sudo systemctl mask ssh.socket    # Previene reactivación accidental

# Habilitar y reiniciar servicio SSH tradicional
sudo systemctl enable ssh
sudo systemctl restart ssh

# Verificación
sudo systemctl status ssh
sudo ss -tlnp | grep :2222        # Debe mostrar escucha en puerto 2222
```

### Crear y Gestionar Claves SSH
```bash
# En máquina LOCAL (no servidor) - Generar clave
ssh-keygen -t ed25519 -f ~/.ssh/servidor_produccion -C "tu_email@ejemplo.com"

# Copiar clave al servidor
ssh-copy-id -i ~/.ssh/servidor_produccion -p 2222 usuario@IP_SERVIDOR

# Configurar cliente SSH local (~/.ssh/config)
Host mi-servidor
    HostName IP_SERVIDOR
    User tu_usuario
    Port 2222
    IdentityFile ~/.ssh/servidor_produccion
    IdentitiesOnly yes
```

## 🛡️ Firewall (UFW) Esencial

### Configuración Básica
```bash
# Políticas por defecto (TODO DENEGADO por defecto)
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Permitir solo lo EXPLÍCITAMENTE necesario
sudo ufw allow from TU_IP_FIJA to any port 2222 proto tcp comment 'SSH - Admin1'
sudo ufw allow from IP_ADMIN2 to any port 2222 proto tcp comment 'SSH - Admin2'
sudo ufw allow 80,443/tcp comment 'HTTP/HTTPS web apps'

# Activar y verificar
sudo ufw --force enable
sudo ufw status numbered verbose
```

### Reglas Específicas para Contenedores Docker
```bash
# Si Docker modifica iptables, ajustar UFW
sudo nano /etc/ufw/after.rules
# Agregar antes del COMMIT:
# -A ufw-before-forward -i docker0 -o eth0 -j ACCEPT
# -A ufw-before-forward -i eth0 -o docker0 -j ACCEPT
```

## 👥 Gestión de Usuarios y Autenticación

### Crear Nuevo Usuario Administrador
```bash
# Crear usuario
sudo adduser nuevo_admin
sudo usermod -aG sudo nuevo_admin

# Configurar directorio SSH
sudo -u nuevo_admin mkdir -p ~nuevo_admin/.ssh
sudo chmod 700 ~nuevo_admin/.ssh

# Añadir clave pública (contenido proporcionado por el usuario)
echo "ssh-ed25519 AAAAC3... clave_publica" | sudo tee -a ~nuevo_admin/.ssh/authorized_keys
sudo chmod 600 ~nuevo_admin/.ssh/authorized_keys
sudo chown -R nuevo_admin:nuevo_admin ~nuevo_admin/.ssh
```

### Políticas de Contraseñas
```bash
# Configurar políticas en /etc/login.defs
sudo nano /etc/login.defs
# Ajustar:
PASS_MAX_DAYS   90
PASS_MIN_DAYS   7
PASS_WARN_AGE   14
UMASK           027

# Instalar PAM para mayor seguridad
sudo apt install libpam-tmpdir libpam-cracklib
```

### Gestión de Cuenta Root
```bash
# 1. Establecer contraseña hiper-compleja (guardar en gestor)
sudo passwd root

# 2. Deshabilitar login SSH directo (ya configurado en sshd_config)
# PermitRootLogin no

# 3. Para tareas administrativas, usar sudo
sudo visudo
# Verificar que usuarios administradores tengan:
# usuario1 ALL=(ALL:ALL) ALL
```

## 🚨 Protección con Fail2ban

### Configuración Mínima Efectiva
```bash
# Crear jail.local personalizado (NO modificar jail.conf)
sudo tee /etc/fail2ban/jail.local > /dev/null << 'EOF'
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 3
enabled = false          # Deshabilitar todo por defecto

[sshd]
enabled = true
port = 2222
maxretry = 3
logpath = %(sshd_log)s
backend = %(sshd_backend)s
EOF

# Probar configuración
sudo fail2ban-client -t

# Reiniciar servicio
sudo systemctl restart fail2ban

# Verificar estado
sudo fail2ban-client status
sudo fail2ban-client status sshd
```

### Comandos de Gestión
```bash
# Ver todas las IP baneadas
sudo fail2ban-client banned

# Desbanear IP específica
sudo fail2ban-client set sshd unbanip IP_A_DESBLOQUEAR

# Añadir IP a lista blanca permanente
echo "IP_A_PROTEGER" | sudo tee -a /etc/fail2ban/jail.d/ignore.local
```

## 🔍 Auditoría y Hardening del Sistema

### Lynis - Auditoría Automatizada
```bash
# Ejecutar auditoría completa
sudo lynis audit system

# Escaneo rápido (solo categorías críticas)
sudo lynis audit system --quick --tests-from-group malware,authentication,networking

# Ver detalles de una sugerencia específica
sudo lynis show details PKGS-7392

# Actualizar Lynis (si hay nueva versión)
sudo lynis update info
```

### Hardening de Kernel (sysctl)
```bash
# Crear configuración personalizada
sudo tee /etc/sysctl.d/99-hardening.conf > /dev/null << 'EOF'
# Protección contra spoofing
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1

# No aceptar paquetes source-routed (ataques)
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0
net.ipv6.conf.default.accept_source_route = 0

# No permitir redirecciones ICMP
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0

# Logging de paquetes sospechosos
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1

# Protección SYN flood
net.ipv4.tcp_syncookies = 1

# Restringir información del kernel
kernel.kptr_restrict = 2
kernel.dmesg_restrict = 1
kernel.perf_event_paranoid = 3
EOF

# Aplicar cambios
sudo sysctl -p /etc/sysctl.d/99-hardening.conf

# Hacer cambios permanentes
sudo sysctl --system
```

### Seguridad para Contenedores Docker
```bash
# Verificar contenedores sin confinar
sudo aa-status | grep unconfined

# Verificar contenedores privilegiados (MUY PELIGROSO)
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}" | grep -E "privileged|--privileged"

# Escanear imágenes en busca de vulnerabilidades
# Instalar trivy o usar docker scout
docker scout quickview tu_imagen:tag
```

## 🆘 Procedimientos de Emergencia

### Acceso por VNC (Cuando SSH Falla)
Situación: No puedes conectarte por SSH al puerto 2222.

Procedimiento del proveedor:

Panel → Servidor → VNC/Console

Obtener credenciales: IP:Puerto y contraseña VNC

Conectar con cliente VNC (Recomendado: UltraVNC Viewer)

Problemas comunes y soluciones:

- Pantalla negra: Hacer clic en ventana + tecla Enter
- Teclado en inglés: `loadkeys la-latin1` o `loadkeys es`
- No pega contraseña: Usar Ctrl+V o clic derecho en ventana VNC

Una vez dentro por VNC:

```bash
# 1. Verificar servicio SSH
sudo systemctl status ssh

# 2. Verificar puerto (debe ser 2222)
sudo ss -tlnp | grep ssh

# 3. Si hay problema con socket activation
sudo systemctl unmask ssh.socket 2>/dev/null
sudo systemctl stop ssh.socket
sudo systemctl mask ssh.socket
sudo systemctl restart ssh

# 4. Verificar firewall
sudo ufw status

# 5. Verificar Fail2ban (podría estar bloqueando)
sudo fail2ban-client status sshd
```

### Sistema de Rescate (ÚLTIMO RECURSO)
Usar solo si:
- VNC no funciona
- El sistema no arranca
- Necesitas montar disco para recuperar datos

Procedimiento del proveedor:

Panel → Servidor → Rescue System

Activar con contraseña temporal

Conectar por SSH al puerto 22 (no 2222)

Montar disco principal:

```bash
fdisk -l  # Identificar partición
mount /dev/sda2 /mnt  # Usar partición correcta
```

Corregir archivos de configuración:

```bash
chroot /mnt /bin/bash
nano /etc/ssh/sshd_config  # Corregir configuración
exit
umount /mnt
reboot
```

### Si Fail2ban Te Bloquea
```bash
# Desde otra IP o sesión existente
# 1. Identificar tu IP pública actual (desde otra máquina)
curl ifconfig.me

# 2. Desbloquear desde el servidor
sudo fail2ban-client set sshd unbanip TU_IP_ACTUAL

# 3. Agregar a lista blanca permanente
echo "TU_IP_FIJA" | sudo tee -a /etc/fail2ban/jail.d/ignoreips.local
sudo systemctl restart fail2ban
```

## ✅ Checklist de Seguridad

### Diario/Semanal
- [ ] Revisar `/var/log/auth.log` en busca de intentos fallidos
- [ ] Verificar estado de servicios críticos: `sudo systemctl status ssh fail2ban`
- [ ] Confirmar que UFW está activo: `sudo ufw status`
- [ ] Revisar actualizaciones de seguridad: `sudo apt update && apt list --upgradable`

### Mensual
- [ ] Ejecutar auditoría completa con Lynis
- [ ] Actualizar sistema: `sudo apt upgrade`
- [ ] Rotar claves SSH (opcional, buena práctica)
- [ ] Verificar backups y hacer prueba de restauración

### Anual o Cambios Importantes
- [ ] Revisar y actualizar políticas de acceso
- [ ] Auditoría de usuarios y permisos
- [ ] Revisar configuración de servicios expuestos
- [ ] Actualizar plan de recuperación ante desastres

## 📖 Comandos de Referencia Rápida

### Diagnóstico
```bash
# Estado de red
sudo ss -tlnp                    # Puertos abiertos
sudo netstat -tulpn              # Alternativa
sudo ufw status verbose          # Estado firewall

# Estado servicios
sudo systemctl status ssh fail2ban
sudo fail2ban-client status sshd

# Logs críticos
sudo tail -f /var/log/auth.log | grep -i "fail\|invalid\|breach"
sudo journalctl -u ssh --since "today" --no-pager
```

### Restauración
```bash
# Restaurar sshd_config desde backup
sudo cp /etc/ssh/sshd_config.backup /etc/ssh/sshd_config
sudo systemctl reload ssh

# Deshacer cambios UFW
sudo ufw --force reset
# Luego reconfigurar según documentación

# Si todo falla - Modo mínimo para recuperar acceso
sudo nano /etc/ssh/sshd_config
# Cambiar temporalmente:
# Port 22
# PasswordAuthentication yes
# PermitRootLogin yes
# Luego: sudo systemctl restart ssh
```

### Mantenimiento
```bash
# Backup de configuraciones críticas
sudo tar -czf /backup/configs_$(date +%Y%m%d).tar.gz \
  /etc/ssh/ /etc/fail2ban/ /etc/ufw/ /etc/sysctl.d/

# Actualizar Lynis y ejecutar
sudo lynis update check
sudo lynis audit system

# Limpiar logs viejos
sudo journalctl --vacuum-time=7d
```

## 📝 Notas Finales y Lecciones Aprendidas

### Errores Comunes a Evitar
- Cambiar puerto SSH sin deshabilitar ssh.socket → Acceso perdido
- Aplicar reglas UFW sin probar conexión primero → Auto-bloqueo
- Deshabilitar PasswordAuthentication antes de probar claves SSH → Acceso perdido
- Usar Sistema de Rescate para problemas de software → Sobreescribe configuraciones

### Buenas Prácticas Confirmadas
- Siempre probar cambios en ventana SSH secundaria antes de cerrar sesión principal
- Documentar cada cambio en configuración de seguridad
- Tener múltiples métodos de acceso (SSH, VNC, Rescue System)
- Backup antes de cambios importantes

### Para Nuevos Administradores
```bash
# Script de bienvenida para nuevos admins
#!/bin/bash
echo "=== CHECKLIST INICIAL ADMIN ==="
echo "1. Generar clave SSH local: ssh-keygen -t ed25519"
echo "2. Enviar clave PUBLICA al admin principal"
echo "3. Solicitar acceso por IP específica"
echo "4. Configurar ~/.ssh/config en local"
echo "5. Probar conexión: ssh -p 2222 usuario@servidor"
echo "==============================="
```

---

**Esta documentación es viva. Actualízala con cada incidente y solución encontrada. La experiencia real es el mejor maestro en administración de sistemas.**

**Última actualización**: $(date)
**Basado en experiencia real de recuperación de servidor VPS**
