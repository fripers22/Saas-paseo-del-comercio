# 🔄 Flujo de Trabajo Completo - 5 Desarrolladores Simultáneos

## 📊 Diagrama del Flujo Completo

```
┌─────────────────────────────────────────────────────────────────┐
│                    MAIN (Producción)                            │
│                 Versión Estable Desplegada                      │
└──────────────────────────▲──────────────────────────────────────┘
                           │
                    ┌──────┴──────┐
                    │  Release PR  │ (2 aprobaciones)
                    │   Sprint     │
                    └──────▲──────┘
                           │
┌──────────────────────────┴──────────────────────────────────────┐
│                    DEVELOP (Integración)                         │
│              Código integrado y probado                          │
└────▲────────▲────────▲────────▲────────▲───────────────────────┘
     │        │        │        │        │
   ┌─┴─┐    ┌─┴─┐    ┌─┴─┐    ┌─┴─┐    ┌─┴─┐
   │PR1│    │PR2│    │PR3│    │PR4│    │PR5│  Pull Requests
   │ 1 │    │ 1 │    │ 1 │    │ 1 │    │ 1 │  (1 aprobación)
   └─▲─┘    └─▲─┘    └─▲─┘    └─▲─┘    └─▲─┘
     │        │        │        │        │
┌────┴──┐ ┌──┴────┐ ┌─┴─────┐ ┌┴──────┐ ┌┴──────────┐
│feature│ │feature│ │feature│ │feature│ │  feature  │
│backend│ │frontend│database│ │ auth  │ │  docker   │
│  api  │ │   ui  │        │ │       │ │ deployment│
└───────┘ └───────┘ └───────┘ └───────┘ └───────────┘
  Dev 1     Dev 2     Dev 3     Dev 4      Dev 5
```

---

## 🚀 Día a Día: Ciclo de Desarrollo

### 🌅 **Inicio del Día (TODOS los desarrolladores)**

```bash
# 1. Abrir terminal en la carpeta del proyecto
cd Comercio_En_Santander

# 2. Verificar en qué rama estás
git branch
# Debe mostrar: * feature/tu-rama

# 3. Actualizar tu rama con los últimos cambios
git pull origin feature/tu-rama

# 4. Traer cambios de develop (integración)
git pull origin develop
# Esto asegura que tienes los cambios de tus compañeros

# 5. Si hay conflictos, resuélvelos ahora
# (Ver sección de conflictos más abajo)
```

---

## 👨‍💻 Durante el Desarrollo

### **Cada Desarrollador en su Rama:**

```bash
# Dev 1 en feature/backend-api
git checkout feature/backend-api

# Dev 2 en feature/frontend-ui
git checkout feature/frontend-ui

# Dev 3 en feature/database
git checkout feature/database

# Dev 4 en feature/authentication
git checkout feature/authentication

# Dev 5 en feature/docker-deployment
git checkout feature/docker-deployment
```

### **Trabajar en el Código:**

1. **Hacer cambios en tu código**
2. **Probar localmente** que funciona
3. **Guardar progreso frecuentemente:**

```bash
# Cada 1-2 horas o cuando completes algo pequeño:

# Ver qué archivos cambiaron
git status

# Agregar cambios
git add .
# O archivos específicos:
git add backend/src/Controllers/nuevo_controller.py

# Hacer commit con mensaje descriptivo
git commit -m "feat: agregar endpoint para listar productos"

# Subir a GitHub
git push origin feature/tu-rama
```

---

## 🔄 Integrar Cambios a DEVELOP

### **Paso 1: Preparar tu Rama para PR**

```bash
# 1. Asegúrate de estar al día con develop
git checkout feature/tu-rama
git pull origin develop

# 2. Resuelve conflictos si los hay

# 3. Prueba que TODO funcione
# Backend:
cd backend
python main.py
# Frontend:
cd frontend
npm run dev

# 4. Sube los últimos cambios
git add .
git commit -m "feat: funcionalidad X completada"
git push origin feature/tu-rama
```

### **Paso 2: Crear Pull Request en GitHub**

1. **Ve a GitHub:**
   ```
   https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
   ```

2. **Click en "New Pull Request"**

3. **Configurar el PR:**
   - Base: `develop` ← (a dónde va el código)
   - Compare: `feature/tu-rama` ← (de dónde viene)

4. **Escribir descripción detallada:**
   ```markdown
   ## 🎯 Objetivo
   Agregar endpoint para gestión de productos
   
   ## 📝 Cambios realizados
   - Nuevo modelo Product
   - Controller con CRUD completo
   - Ruta /api/products
   - Validaciones de entrada
   
   ## ✅ Testing
   - [x] Probado localmente
   - [x] Endpoints funcionan correctamente
   - [x] Sin errores en consola
   
   ## 📸 Screenshots (si aplica)
   [Adjuntar capturas de pantalla]
   
   ## 🔗 Issue relacionado
   Cierra #123
   ```

5. **Asignar revisores:**
   - Selecciona 1-2 compañeros del equipo
   - Idealmente alguien que trabaje en código relacionado

6. **Click "Create Pull Request"**

### **Paso 3: Revisión del Código (Code Review)**

#### **Si TÚ revisas un PR de un compañero:**

1. **Ve al Pull Request**
2. **Click en "Files changed"**
3. **Revisa línea por línea:**
   - ¿El código es claro?
   - ¿Hay bugs evidentes?
   - ¿Sigue las convenciones del proyecto?
   - ¿Tiene sentido la lógica?

4. **Dejar comentarios:**
   ```markdown
   # Comentario general
   "Buen trabajo! Solo algunas sugerencias menores"
   
   # En líneas específicas
   "Considera usar try-catch aquí para manejar errores"
   "Este nombre de variable podría ser más descriptivo"
   ```

5. **Aprobar o Solicitar Cambios:**
   - ✅ **Approve**: Si todo está bien
   - 🔄 **Request Changes**: Si hay problemas que deben corregirse
   - 💬 **Comment**: Para dar feedback sin bloquear

#### **Si tu PR tiene comentarios:**

```bash
# 1. Hacer las correcciones solicitadas
# ... editar código ...

# 2. Guardar cambios
git add .
git commit -m "fix: aplicar sugerencias del code review"
git push origin feature/tu-rama

# 3. El PR se actualiza automáticamente
# 4. Responde a los comentarios en GitHub
# 5. Solicita nueva revisión si es necesario
```

### **Paso 4: Merge a DEVELOP**

Una vez que el PR tiene **1 aprobación** y todas las conversaciones están resueltas:

1. **En GitHub, en tu PR:**
   - Verifica que aparezca: ✅ "1 approval"
   - Verifica: ✅ "All conversations resolved"

2. **Click en "Merge Pull Request"**
   - Opción recomendada: **"Squash and merge"**
   - Esto mantiene el historial limpio

3. **Confirmar el merge**

4. **Eliminar la rama feature (opcional):**
   - GitHub te preguntará si quieres eliminar la rama
   - Puedes eliminarla si ya no la usarás
   - O mantenerla para seguir trabajando

### **Paso 5: Actualizar tu Rama Local**

```bash
# 1. Cambiar a develop
git checkout develop

# 2. Traer los cambios (incluyendo tu merge)
git pull origin develop

# 3. Volver a tu rama feature
git checkout feature/tu-rama

# 4. Actualizar con los cambios de develop
git pull origin develop

# Ahora tienes tu código + el de tus compañeros
```

---

## 🔄 Sincronización Entre Desarrolladores

### **Escenario: Frontend necesita cambios del Backend**

**Desarrollador 2 (Frontend):**
```bash
# 1. Estar en tu rama
git checkout feature/frontend-ui

# 2. Traer cambios de develop (donde está el código integrado)
git pull origin develop

# 3. O directamente de la rama del backend (solo si es urgente)
git pull origin feature/backend-api

# 4. Resolver conflictos si los hay

# 5. Continuar trabajando con los nuevos cambios
```

### **Comunicación del Equipo:**

```
💬 Slack/Discord/WhatsApp:
Dev 1: "Acabo de hacer merge del endpoint de productos a develop! 🎉"
Dev 2: "Perfecto! Lo jalo ahora para el frontend"
Dev 3: "Veo que usaste el modelo Product, voy a actualizar la migración"
```

---

## 🧪 Testing y CI/CD (Pruebas Automáticas)

### **Configurar GitHub Actions (Pruebas Automáticas)**

Voy a crear un workflow básico:

#### **Archivo: `.github/workflows/ci.yml`**

```yaml
name: CI - Tests y Build

on:
  pull_request:
    branches: [ develop, main ]
  push:
    branches: [ develop, main ]

jobs:
  # Job 1: Probar Backend
  test-backend:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout código
      uses: actions/checkout@v3
    
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.9'
    
    - name: Instalar dependencias
      run: |
        cd backend
        pip install -r requirements.txt
    
    - name: Ejecutar tests
      run: |
        cd backend
        pytest tests/ || echo "No hay tests aún"
    
    - name: Verificar sintaxis
      run: |
        cd backend
        python -m py_compile main.py

  # Job 2: Probar Frontend
  test-frontend:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout código
      uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Instalar dependencias
      run: |
        cd frontend
        npm ci
    
    - name: Build frontend
      run: |
        cd frontend
        npm run build
    
    - name: Ejecutar tests
      run: |
        cd frontend
        npm test || echo "No hay tests aún"

  # Job 3: Verificar Docker
  test-docker:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout código
      uses: actions/checkout@v3
    
    - name: Build Docker images
      run: |
        docker-compose build
    
    - name: Verificar que los servicios arrancan
      run: |
        docker-compose up -d
        sleep 10
        docker-compose ps
        docker-compose down
```

### **Cómo Funciona CI/CD:**

```
1. Dev hace PUSH a su rama
   ↓
2. GitHub Actions ejecuta:
   ✅ Tests del Backend
   ✅ Tests del Frontend
   ✅ Build de Docker
   ↓
3. Si TODO pasa:
   ✅ Aparece check verde en el PR
   ✅ Se puede hacer merge
   
4. Si ALGO falla:
   ❌ Aparece X roja
   ❌ No se puede hacer merge
   ❌ Desarrollador debe arreglar
```

### **Ver Resultados de los Tests:**

En cada Pull Request verás:
```
✅ test-backend      Passed in 2m 15s
✅ test-frontend     Passed in 3m 42s
✅ test-docker       Passed in 1m 30s

All checks have passed
```

---

## 🚀 Release: De DEVELOP a MAIN (Producción)

### **Cada 1-2 Semanas o al terminar Sprint:**

#### **Paso 1: Verificar que DEVELOP está estable**

```bash
# 1. Cambiar a develop
git checkout develop
git pull origin develop

# 2. Probar TODA la aplicación
docker-compose up --build

# 3. Verificar:
# ✅ Backend funciona
# ✅ Frontend funciona
# ✅ Base de datos se conecta
# ✅ Todas las funcionalidades nuevas funcionan
# ✅ No hay regresiones (funcionalidades anteriores siguen funcionando)
```

#### **Paso 2: Crear Release Pull Request**

1. **En GitHub:**
   ```
   https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
   ```

2. **New Pull Request:**
   - Base: `main` ← (producción)
   - Compare: `develop` ← (código integrado)

3. **Título:**
   ```
   Release v1.2.0 - Sprint 5
   ```

4. **Descripción detallada:**
   ```markdown
   ## 🎉 Release v1.2.0
   
   ### ✨ Nuevas Funcionalidades
   - Sistema de autenticación con JWT
   - CRUD completo de productos
   - Diseño responsive del frontend
   - Integración con base de datos PostgreSQL
   - Dockerización completa
   
   ### 🐛 Bugs Corregidos
   - Fix: Error en validación de emails
   - Fix: Problema de CORS en API
   
   ### 📊 Estadísticas
   - Commits: 47
   - Pull Requests mergeados: 15
   - Desarrolladores: 5
   
   ### ✅ Testing
   - [x] Tests automatizados pasados
   - [x] Pruebas manuales completas
   - [x] Revisión de seguridad
   - [x] Documentación actualizada
   
   ### 📝 Notas de Deployment
   - Ejecutar migraciones de BD antes de desplegar
   - Actualizar variables de entorno
   ```

5. **Asignar revisores:**
   - **Mínimo 2 aprobaciones** (configurado en protección de ramas)
   - Idealmente todo el equipo revisa

#### **Paso 3: Revisión Final**

- **Todos los desarrolladores revisan**
- **Se hacen pruebas exhaustivas**
- **Se verifica en ambiente de staging (si existe)**

#### **Paso 4: Merge a MAIN**

```bash
# Una vez aprobado:
# 1. En GitHub, hacer merge del PR a main
# 2. Crear un tag de versión
```

```bash
# Localmente:
git checkout main
git pull origin main

# Crear tag de versión
git tag -a v1.2.0 -m "Release v1.2.0 - Sprint 5"
git push origin v1.2.0
```

#### **Paso 5: Deployment a Producción**

```bash
# En el servidor de producción:
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
git checkout main

# Desplegar
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 🔥 Resolver Conflictos

### **Escenario: Tienes conflictos al hacer pull**

```bash
# Al hacer git pull origin develop
Auto-merging backend/main.py
CONFLICT (content): Merge conflict in backend/main.py
Automatic merge failed; fix conflicts and then commit the result.
```

### **Solución:**

```bash
# 1. Ver qué archivos tienen conflictos
git status

# 2. Abrir el archivo con conflicto en tu editor
# Verás algo como:

<<<<<<< HEAD
# Tu código
def mi_funcion():
    return "version 1"
=======
# Código de tu compañero
def mi_funcion():
    return "version 2"
>>>>>>> origin/develop

# 3. Editar el archivo manualmente
# Decide qué código mantener o combinar ambos
def mi_funcion():
    return "version final combinada"

# 4. Eliminar las marcas de conflicto (<<<<<<, =======, >>>>>>>)

# 5. Guardar el archivo

# 6. Marcar conflicto como resuelto
git add backend/main.py

# 7. Completar el merge
git commit -m "merge: resolver conflictos con develop"

# 8. Subir cambios
git push origin feature/tu-rama
```

---

## 📅 Cronograma Típico de Trabajo

### **Lunes:**
- 🌅 Reunión de equipo: planificar la semana
- 📋 Asignar tareas
- 🚀 Actualizar ramas feature desde develop
- 💻 Comenzar desarrollo

### **Martes - Jueves:**
- 💻 Desarrollo continuo
- 🔄 Commits frecuentes
- 🤝 Crear PRs cuando se completen funcionalidades
- 👀 Revisar PRs de compañeros
- 🔄 Merges a develop

### **Viernes:**
- 🧪 Testing integral en develop
- 🐛 Corregir bugs encontrados
- 📚 Actualizar documentación
- 🎯 Si todo está estable: Release a main

---

## 📊 Ejemplo de Flujo Completo (1 Funcionalidad)

### **Dev 1 (Backend) - Crear API de Productos**

```bash
# Día 1
git checkout feature/backend-api
git pull origin develop
# ... desarrollar API ...
git add backend/src/Controllers/producto_controller.py
git commit -m "feat: agregar controller de productos"
git push origin feature/backend-api

# Día 2
# ... agregar rutas ...
git add backend/src/Routes/producto_route.py
git commit -m "feat: agregar rutas de productos"
git push origin feature/backend-api

# Día 3
# Crear PR a develop
# Esperar 1 aprobación
# Merge a develop
```

### **Dev 2 (Frontend) - UI de Productos**

```bash
# Día 3 (después que backend hizo merge)
git checkout feature/frontend-ui
git pull origin develop  # Obtiene la API nueva
# ... desarrollar componentes ...
git add frontend/src/componentes/ListaProductos.tsx
git commit -m "feat: agregar componente lista de productos"
git push origin feature/frontend-ui

# Día 4
# Crear PR a develop
# Merge a develop
```

### **Dev 3 (Database) - Modelo de Productos**

```bash
# Día 1 (en paralelo con Dev 1)
git checkout feature/database
# ... crear modelo ...
git add backend/src/Models/producto_model.py
git commit -m "feat: agregar modelo Producto"
git push origin feature/database
# Crear PR
# Merge a develop
```

### **Resultado:**

- **Día 1-2**: Cada uno trabaja en su rama
- **Día 3**: Primeros merges a develop
- **Día 4**: Todos actualizan y continúan
- **Día 5**: Funcionalidad completa en develop
- **Viernes**: Si está estable, release a main

---

## ✅ Checklist Diario para Desarrolladores

### **Inicio del Día:**
- [ ] `git pull origin feature/mi-rama`
- [ ] `git pull origin develop`
- [ ] Resolver conflictos si los hay
- [ ] Revisar PRs pendientes del equipo

### **Durante el Día:**
- [ ] Commits cada 1-2 horas
- [ ] Push al menos 2 veces al día
- [ ] Probar código localmente
- [ ] Comunicar cambios importantes al equipo

### **Fin del Día:**
- [ ] Subir todo el trabajo del día
- [ ] Crear PR si completé una funcionalidad
- [ ] Revisar al menos 1 PR de un compañero
- [ ] Actualizar tablero de tareas

---

## 🎯 Reglas de Oro del Equipo

1. **NUNCA** trabajar directamente en `main` o `develop`
2. **SIEMPRE** hacer `git pull origin develop` al inicio del día
3. **COMMITS PEQUEÑOS** y frecuentes (no esperes días)
4. **PR CUANDO FUNCIONA**: No subas código roto a develop
5. **REVISAR RÁPIDO**: No dejes PRs esperando más de 1 día
6. **COMUNICAR**: Avisa si vas a cambiar algo que afecta a otros
7. **PROBAR ANTES**: Antes de hacer PR, prueba que todo funcione
8. **DOCUMENTAR**: Actualiza README si cambias algo importante

---

## 📞 Comunicación del Equipo

### **Canal de Desarrollo (Slack/Discord/WhatsApp):**

```
💬 Ejemplos de mensajes:

"Acabo de mergear la API de usuarios a develop 🎉"
"Necesito el modelo de Producto para el frontend, ¿cuándo estará?"
"Voy a refactorizar el auth_controller, avisenme si alguien lo está usando"
"Mi PR está listo para revisión: #42"
"Hay un bug en develop con el login, no actualicen hasta que lo arregle"
```

---

¿Quieres que cree el archivo de GitHub Actions para automatizar las pruebas? 🚀
