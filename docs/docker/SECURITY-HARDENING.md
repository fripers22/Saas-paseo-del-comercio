# Docker Security Hardening

Este documento describe el hardening aplicado a los contenedores de produccion.

## Cambios aplicados

- HEALTHCHECK en la imagen de produccion (Dockerfile).
- Filesystem read-only en produccion.
- Capabilities minimizadas con cap_drop=ALL.
- no-new-privileges habilitado.
- tmpfs en /tmp para evitar escrituras en filesystem.

## Configuracion aplicada

### Dockerfile

- HEALTHCHECK con request local a / en el puerto interno.

### docker-compose.prod.yml

- read_only: true
- tmpfs: /tmp
- cap_drop: [ALL]
- security_opt: ["no-new-privileges:true"]

## Perfiles seccomp y AppArmor

Recomendado para entornos de produccion:

- Seccomp: usar el perfil default de Docker o un perfil custom reducido.
- AppArmor: habilitar un perfil restrictivo y revisar syscall denegadas.

Ejemplo (ajustar segun entorno):

- Seccomp custom: /etc/docker/seccomp-profile.json
- AppArmor profile: docker-default o un perfil dedicado

## Validacion rapida

1. Levantar prod:
   - docker-compose -f docker-compose.prod.yml up -d

2. Verificar healthcheck:
   - docker ps

3. Verificar no-new-privileges:
   - docker inspect paseo-del-comercio-prod | Select-String -Pattern "NoNewPrivileges"
