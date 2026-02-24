# Checklist de Seguridad Rápida para VPS Ubuntu

## 📋 Checklist de Verificación Rápida

### ✅ **1. Acceso y Autenticación**
- [ ] SSH configurado con autenticación por clave (sin contraseña)
- [ ] Root login deshabilitado en SSH
- [ ] Protocolo SSH 2 exclusivamente
- [ ] Fail2ban instalado y configurado
- [ ] Contraseñas fuertes para todos los usuarios
- [ ] Usuarios innecesarios eliminados

### ✅ **2. Firewall y Red**
- [ ] UFW (Uncomplicated Firewall) activado
- [ ] Solo puertos necesarios abiertos (ej: 22, 80, 443)
- [ ] Reglas de entrada restrictivas
- [ ] IPv6 configurado si es necesario
- [ ] Servicios innecesarios deshabilitados

### ✅ **3. Actualizaciones del Sistema**
- [ ] Sistema completamente actualizado
- [ ] Actualizaciones automáticas de seguridad habilitadas
- [ ] Repositorios oficiales configurados
- [ ] Kernel actualizado a última versión estable

### ✅ **4. Configuración de Servicios**
- [ ] Solo servicios esenciales en ejecución
- [ ] Servicios web con permisos mínimos
- [ ] Bases de datos con acceso restringido
- [ ] Logs de servicios configurados y rotados

### ✅ **5. Monitoreo y Logs**
- [ ] Logrotate configurado y activo
- [ ] Logs de autenticación monitoreados
- [ ] Alertas para intentos fallidos de login
- [ ] Espacio en disco para logs asegurado

### ✅ **6. Archivos y Permisos**
- [ ] Permisos correctos en archivos críticos:
  - /etc/passwd (644)
  - /etc/shadow (640)
  - /etc/sudoers (440)
  - /etc/ssh/sshd_config (600)
- [ ] Archivos SUID/SGID revisados
- [ ] Tareas cron auditadas

### ✅ **7. Seguridad del Kernel**
- [ ] ASLR (Address Space Layout Randomization) activado
- [ ] Protección contra ejecución en pila
- [ ] Sysctl hardening aplicado
- [ ] /proc y /sys protegidos

## 🔧 **Comandos de Verificación Rápida**

### **Estado del Sistema**
```bash
# Verificar usuarios
cat /etc/passwd | grep -E ":/bin/(bash|sh)"
getent group sudo

# Servicios activos
systemctl list-units --type=service --state=running

# Puertos abiertos
ss -tulpn

# Actualizaciones pendientes
apt list --upgradable
```

### **Estado de Seguridad**
```bash
# Firewall
sudo ufw status verbose

# SSH config
sudo grep -E "(PermitRootLogin|PasswordAuthentication|Protocol)" /etc/ssh/sshd_config

# Intentos fallidos SSH
sudo grep "Failed password" /var/log/auth.log | tail -20
```

## 🛡️ **Herramientas Recomendadas**

### **Instalación Básica**
```bash
# Herramientas esenciales
sudo apt update
sudo apt install -y \
  fail2ban \
  ufw \
  lynis \
  rkhunter \
  chkrootkit \
  nmap \
  auditd
```

### **Auditoría Rápida**
```bash
# Ejecutar auditoría básica

sudo ./backend/scripts/security/security_audit.sh

# Auditoría completa con reporte
sudo ./backend/scripts/security/security_audit.sh --full --report

# Escaneo con Lynis
sudo lynis audit system --quick
```

## 📊 **Métricas de Seguridad a Monitorear**

### **Diariamente**
- [ ] Intentos fallidos de SSH
- [ ] Uso de CPU/memoria anómalo
- [ ] Espacio en disco
- [ ] Servicios críticos activos

### **Semanalmente**
- [ ] Actualizaciones de seguridad
- [ ] Logs de auditoría
- [ ] Backups verificados
- [ ] Reglas de firewall

### **Mensualmente**
- [ ] Auditoría completa del sistema
- [ ] Revisión de usuarios y permisos
- [ ] Escaneo de vulnerabilidades
- [ ] Actualización de herramientas de seguridad

## 🚨 **Respuesta a Incidentes**

### **Señales de Alerta**
- [ ] Múltiples intentos fallidos de login
- [ ] Procesos desconocidos ejecutándose
- [ ] Cambios en archivos críticos no autorizados
- [ ] Tráfico de red inusual
- [ ] Consumo anómalo de recursos

### **Acciones Inmediatas**
1. **Aislar** el sistema si es necesario
2. **Documentar** todo lo observado
3. **Analizar** logs relevantes
4. **Contener** la posible brecha
5. **Notificar** según procedimiento

## 📈 **Mejoras Continuas**

### **Hardening Adicional**
- [ ] Configurar SELinux/AppArmor
- [ ] Implementar 2FA para SSH
- [ ] Configurar IPS/IDS
- [ ] Establecer políticas de contraseñas
- [ ] Implementar monitoreo centralizado

### **Pruebas Periódicas**
- [ ] Escaneos de vulnerabilidades
- [ ] Pruebas de penetración
- [ ] Simulacros de incidentes
- [ ] Auditorías externas

## 📚 **Recursos Adicionales**

### **Documentación Oficial**
- [Guía de Hardening de Ubuntu](https://ubuntu.com/security/hardening)
- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks/)
- [Manual de seguridad de Debian](https://www.debian.org/doc/manuals/securing-debian-manual/)

### **Herramientas Avanzadas**
- **OpenVAS/GVM**: Escáner de vulnerabilidades
- **OSSEC**: Sistema de detección de intrusos
- **ClamAV**: Antivirus para servidores
- **AIDE**: Detección de intrusiones por integridad de archivos

---

**Última actualización**: $(date +%Y-%m-%d)
**Próxima auditoría programada**: $(date -d "+30 days" +%Y-%m-%d)

> ⚠️ **Nota**: Esta checklist es un punto de partida. Adapta las verificaciones según las necesidades específicas de tu entorno y aplicaciones.