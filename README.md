# paseo-del-comercio
Centro comercial virtual 24/7 que conecta clientes con los productos de los propietarios de tiendas. Este repositorio contiene el desarrollo de la plataforma para facilitar la visualización de productos y la interacción entre usuarios y comerciantes.

---

## 🔧 Configuración de Variables de Entorno

### Configuración local (desarrollo)

**Paso 1:** Copiar el archivo de ejemplo en la raíz del proyecto:
```bash
cp .env.example .env.local
```

**Paso 2:** Copiar el archivo de ejemplo para el backend:
```bash
cp backend/.env.example backend/.env.local
```


**Paso 3:** Editar `.env.local` y `backend/.env.local` con tus credenciales reales:

**Variables obligatorias para frontend (`.env.local`):**
- `NEXT_PUBLIC_SUPABASE_URL`: URL de tu proyecto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Clave anónima pública de Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: Clave de servicio de Supabase (⚠️ **NUNCA** subir a Git)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clave pública de Clerk para autenticación
- `CLERK_SECRET_KEY`: Clave secreta de Clerk (⚠️ **NUNCA** subir a Git)

**Variables obligatorias para backend (`backend/.env.local`):**
- `SUPABASE_URL`: URL de tu proyecto Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: Clave de servicio de Supabase (⚠️ **NUNCA** subir a Git)
- `CLOUDFLARE_R2_ACCOUNT_ID`: ID de cuenta de Cloudflare R2
- `CLOUDFLARE_R2_ACCESS_KEY_ID`: Access key de Cloudflare R2
- `CLOUDFLARE_R2_SECRET_ACCESS_KEY`: Secret key de Cloudflare R2 (⚠️ **NUNCA** subir a Git)

### ⚠️ IMPORTANTE - Seguridad de Variables de Entorno

- ✅ `.env.example` contiene la estructura de variables sin valores reales
- ✅ `.env.local` y `backend/.env.local` están en `.gitignore` y **NUNCA** deben subirse a Git
- ✅ Usa `.env.example` como referencia de estructura, **NO** contenga secretos reales
- ✅ Para producción, usa variables de entorno del sistema o secretos del proveedor de hosting
- ❌ **NUNCA** commits archivos `.env`, `.env.local` o `.env.production` con credenciales reales

### Configuración Docker

Para desarrollo con Docker:
```bash
cp .env.docker .env.local
# Edita .env.local con tus credenciales
npm run docker:dev
```

Para producción:
```bash
# Usa variables de entorno del sistema en lugar de archivos .env
npm run docker:prod
```

---

# '[HU-XXX] EJEMPLO HISTORIAS DE USUARIO '

## 📖 Historia de Usuario

Como 
Quiero
Para




## 🔁 Flujo Esperado

- El usuario obtiene la fecha de proceso desde la interfaz.
- El sistema consume el endpoint /api/v1/cartera/precierre/saldos_consolidados?fecha_proceso=YYYY-MM-DD.
- El backend consulta la base de datos de Réplica filtrando por pCieCarFecCie.
- Se realiza la suma de los valores consolidados para los campos:
- pCieCarSalAct / Capital
- pCieCarIntCau / Intereses causados
- pCieCarIntCon / Intereses contingentes


## ✅ Criterios de Aceptación

### 1. 🔍 Estructura y lógica del servicio

- [ ] Se expone un endpoint GET con parámetro fecha_proceso.
- [ ] Se valida que la fecha recibida tenga registros en la tabla preciecar.


### 2. 📆 Estructura de la información

- [ ] Se responde con la siguiente estructura en JSON:

```json
{
  "mensaje": "Consulta de saldos exitosa",
  "data": {
    "fecha_proceso": "2025-07-31",
    "capital_total": 8500000000,
    "intereses_causados": 2400000,
    "intereses_contingentes": 1200000
  },
  "success": true
}
```

- [ ] Si no existen datos, el backend retorna:

```json
{
  "mensaje": "No existen datos consolidados para la fecha indicada",
  "data": {
    "fecha_proceso": "2025-07-31",
    "capital_total": 0,
    "intereses_causados": 0,
    "intereses_contingentes": 0
  },
  "success": false
}
```

## 🔧 Notas Técnicas

## 🚀 Endpoint – Consulta del Último Cierre

- **Método HTTP:** `GET`
- **Ruta:** ` /api/v1/cartera/precierre/saldos_consolidados`

## 📤 Ejemplo de Respuesta JSON

````json

```json
{
  "mensaje": "Consulta de saldos exitosa",
  "data": {
    "fecha_proceso": "2025-07-31",
    "capital_total": 8500000000,
    "intereses_causados": 2400000,
    "intereses_contingentes": 1200000
  },
  "success": true
}

````

- [ ] Si no existen datos, el backend retorna:

```json
{
  "mensaje": "No existen datos consolidados para la fecha indicada",
  "data": {
    "fecha_proceso": "2025-07-31",
    "capital_total": 0,
    "intereses_causados": 0,
    "intereses_contingentes": 0
  },
  "success": false
}
```

## 🧪 Requisitos de Pruebas

## 🔍 Casos de Prueba Funcional

### ✅ Caso 1: 

- **Precondición:** La tabla preciecar contiene registros con la fecha de cierre proporcionada (fecha_proceso).
- **Acción:** Ejecutar el endpoint GET /api/v1/cartera/precierre/saldos_consolidados?fecha_proceso=2025-06-30.
- **Resultado esperado:**

  - 
  - 
  - 
  - 

  ### ✅ Caso 2:

- **Precondición:** : La tabla preciecar no contiene registros con la fecha 2025-07-31 (finde mes a procesar).
- **Acción:** Ejecutar el endpoint con GET /api/v1/cartera/precierre/saldos_consolidados?fecha_proceso=2025-07-31.
- **Resultado esperado:**
  - Código HTTP 200 OK
  - Campo capital = 0
  - Campo intereses_causados = 0
  - Campo intereses_contingentes = 0
  - Campo mensaje contiene el texto: "No existen saldos consolidados para la fecha proporcionada"

### ✅ Caso 3: 

- **Precondición:** Ejecución exitosa del endpoint.
- **Resultado esperado:** : La respuesta JSON debe contener exactamente los campos:

  - "capital" (número decimal)
  - "intereses_causados" (número decimal)
  - "intereses_contingentes" (número decimal)
  - "mensaje" (texto)

  ### ❌ Caso 4: 

- **Precondición:** El usuario envía el parámetro fecha_proceso con formato incorrecto (por ejemplo, "30-06-2025").
- **Acción:** Ejecutar el endpoint con GET /api/v1/cartera/precierre/saldos_consolidados?fecha_proceso=30-06-2025.
- **Resultado esperado:**

  - Código HTTP 400 Bad Request
  - Campo `mensaje` contiene un texto descriptivo como: `"No fue posible consultar el último cierre."`
  - Campo mensaje contiene el texto: "Formato de fecha no válido. Debe ser YYYY-MM-DD"

  ### ❌ Caso 5: 

- **Precondición:** La base de datos no está disponible o ocurre un error en la consulta.
- **Acción:** Ejecutar el endpoint bajo condiciones simuladas de fallo de BD.
- **Resultado esperado:**
  - Código HTTP 503 Service Unavailable
  - Campo mensaje contiene el texto: "No fue posible consultar los saldos consolidados"

## ✅ Definición de Hecho

#Historia: Consulta del Último Cierre Procesado

## 📦 Alcance Funcional

- [ ] El endpoint entrega información correctamente en base a la fecha proporcionada
- [ ] Los valores consolidados son exactos y están en formato numérico.
- [ ] La respuesta JSON cumple con el contrato definido.

  ## 🧪 Pruebas Completadas

- [ ] Se ejecutaron pruebas unitarias para sumar correctamente los saldos.
- [ ] Se cubrieron los casos de error y respuesta sin datos.
- [ ] Las pruebas funcionales están documentadas y pasadas.

  ## 📄 Documentación Técnica

- [ ] Endpoint documentado en Swagger / OpenAPI.
- [ ] Se describe:

  - Propósito del endpoint
  - Campos de entrada y salida
  - Ejemplo de respuesta exitosa
  - Ejemplo de error

  ## 🔐 Manejo de Errores

- [ ] Se devuelve código HTTP 500 o 503 cuando no hay conexión a la base de datos.
- [ ] El campo `mensaje` en el JSON incluye un texto amigable y claro para el usuario técnico o frontend.


# Comandos GIT

### Conceptos Clave

- **Repositorio**: Directorio que contiene el proyecto y su historial de versiones
- **Commit**: Instantánea de los cambios realizados en el proyecto
- **Branch**: Línea independiente de desarrollo
- **Merge**: Proceso de combinar cambios de diferentes ramas
- **Remote**: Versión del repositorio alojada en un servidor remoto


## Comandos Básicos de Git

### Inicialización y Clonado

```bash
# Inicializar un nuevo repositorio
git init

# Clonar un repositorio existente
git clone https://github.com/usuario/repositorio.git

# Clonar con un nombre específico
git clone https://github.com/usuario/repositorio.git mi-proyecto
```

### Seguimiento de Cambios

```bash
# Ver estado del repositorio
git status

# Agregar archivos al staging area
git add archivo.txt
git add .                    # Agregar todos los archivos
git add *.js                 # Agregar archivos por patrón

# Confirmar cambios
git commit -m "Mensaje descriptivo del commit"
git commit -am "Agregar y confirmar archivos modificados"

# Ver historial de commits
git log
git log --oneline           # Formato compacto
git log --graph             # Mostrar gráfico de ramas
```

### Información y Diferencias

```bash
# Ver diferencias no confirmadas
git diff

# Ver diferencias en staging area
git diff --cached

# Ver diferencias entre commits
git diff commit1 commit2

# Mostrar información de un commit específico
git show commit-hash
```

### Deshacer Cambios

```bash
# Deshacer cambios en working directory
git checkout -- archivo.txt

# Quitar archivo del staging area
git reset HEAD archivo.txt

# Deshacer último commit (mantener cambios)
git reset --soft HEAD~1

# Deshacer último commit (eliminar cambios)
git reset --hard HEAD~1
```

> **⚠️ Advertencia**: `git reset --hard` elimina permanentemente los cambios no confirmados.

---

## Trabajo con Ramas

### Gestión de Ramas

```bash
# Listar ramas locales
git branch

# Listar todas las ramas (locales y remotas)
git branch -a

# Crear nueva rama
git branch nueva-funcionalidad

# Cambiar a una rama
git checkout nueva-funcionalidad

# Crear y cambiar a nueva rama
git checkout -b nueva-funcionalidad

# Cambiar a rama (comando moderno)
git switch nueva-funcionalidad

# Crear y cambiar a nueva rama (comando moderno)
git switch -c nueva-funcionalidad
```

### Fusión de Ramas

```bash
# Fusionar rama en la rama actual
git merge nombre-rama

# Fusión con mensaje personalizado
git merge nombre-rama -m "Mensaje de merge"

# Fusión sin fast-forward
git merge --no-ff nombre-rama

# Eliminar rama local
git branch -d nombre-rama

# Eliminar rama forzadamente
git branch -D nombre-rama
```

### Rebase

```bash
# Rebase interactivo
git rebase -i HEAD~3

# Rebase sobre otra rama
git rebase development

# Continuar rebase después de resolver conflictos
git rebase --continue

# Abortar rebase
git rebase --abort
```

> **Nota**: Usa rebase para mantener un historial lineal y limpio, pero evítalo en ramas compartidas.

---
*-*-*-*-*-*-**/*/*/*/*/*/*/
## GitHub: Comandos Remotos
### Sincronización con Repositorio Remoto

```bash
# Subir cambios al repositorio remoto
git push origin development
# Subir nueva rama al remoto
git push -u origin nueva-funcionalidad

# Subir todas las ramas
git push --all origin

# Subir tags
git push --tags origin

# Forzar push (usar con precaución)
git push --force origin development
```

### Obtener Cambios del Remoto

```bash
# Obtener cambios sin fusionar
git fetch origin

# Obtener y fusionar cambios
git pull origin development

# Pull con rebase
git pull --rebase origin development

# Establecer rama upstream
git branch --set-upstream-to=origin/development development
```


---

## Solución de Conflictos

### Identificar y Resolver Conflictos

```bash
# Ver archivos con conflictos
git status

# Ver diferencias de conflictos
git diff

# Resolver conflictos manualmente y confirmar
git add archivo-resuelto.txt
git commit -m "Resolver conflicto en archivo-resuelto.txt"

# Usar herramienta de merge
git mergetool
```

## Buenas Prácticas y Recomendaciones

### Estructura de Commits

```bash
# Formato recomendado para mensajes de commit
git commit -m "tipo: descripción breve

Explicación detallada del cambio (opcional)

Resolves #123"

# Ejemplos de tipos comunes:
# feat: nueva funcionalidad
# fix: corrección de bug
# docs: cambios en documentación
# style: cambios de formato
# refactor: refactorización de código
# test: agregar o modificar tests
```


### Flujo de Trabajo Recomendado

```bash
# 1. Actualizar rama principal
git checkout development
git pull origin development

# 2. Crear rama para nueva funcionalidad
git checkout -b feature/descripcion-funcionalidad

# 3. Hacer commits frecuentes y descriptivos
git add .
git commit -m "feat: implementar validación de formulario"

# 4. Mantener rama actualizada
git checkout development
git pull origin development
git checkout feature/descripcion-funcionalidad
git rebase development

# 5. Subir cambios
git push -u origin feature/descripcion-funcionalidad

# 6. Crear Pull Request en GitHub
# 7. Después de aprobación, fusionar y limpiar
git checkout development
git pull origin development
git branch -d feature/descripcion-funcionalidad
```

### Comandos de Limpieza

```bash
# Limpiar archivos no rastreados
git clean -n                # Vista previa
git clean -f                # Ejecutar limpieza

# Limpiar ramas fusionadas
git branch --merged | grep -v development | xargs -n 1 git branch -d

# Limpiar referencias remotas obsoletas
git remote prune origin
```

### Configuración Avanzada

```bash
# Configurar autopush para branches
git config --global push.default current

# Configurar rebase por defecto para pull
git config --global pull.rebase true

# Configurar colores
git config --global color.ui auto

# Configurar .gitignore global
git config --global core.excludesfile ~/.gitignore_global
```

### Herramientas Útiles

```bash
# Buscar texto en historial
git log -S "texto-a-buscar"

# Encontrar quién modificó una línea
git blame archivo.txt

# Buscar commit que introdujo un bug
git bisect start
git bisect bad              # Commit con bug
git bisect good commit-hash # Commit sin bug

# Guardar cambios temporalmente
git stash
git stash pop
git stash list
git stash apply stash@{0}
```


# Comandos necesarios para ejecutar sobre docker

Tener instalado docker y docker-compose:

```bash
docker --version
docker-compose --version  # o docker compose version
```

Ejecutamos el proyecto:

```bash
sudo docker-compose -f docker-compose.dev.yml up

# O
sudo ./docker-commands.sh dev
```

Ahora el proyecto se ejecuta en [localhost:3000](localhost:3000)

Si instalamos nuevas dependencias en el proyecto, hacer:


```bash
sudo docker-compose -f docker-compose.dev.yml down

# O
sudo ./docker-commands.sh down
```
Ahora:

```bash
sudo docker-compose -f docker-compose.dev.yml build

```
Y finalmente

```bash
sudo docker-compose -f docker-compose.dev.yml up

# O
sudo ./docker-commands.sh dev

```


# Comandos necesarios para montaje seguro

Tener instalado docker y docker-compose:

```bash
docker --version
docker-compose --version  # o docker compose version
```

Ahora ejecutamos para asegurar ejecución:

```bash
npm run build
# Ejecución manual
sudo docker-compose -f docker-compose.prod.yml build

# Ejecución automática
sudo ./docker-commands.sh build

```


Si todos los comandos anteriores ejecutan sin problemas *Ya se puede subir al repositorio* o hacer *push a la rama*
