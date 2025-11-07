# 🚀 Guía de Trabajo en Equipo - Comercio en Santander

> **Guía completa para trabajar con Git y GitHub en equipo**

---

## 📋 Índice Rápido

1. [Inicio Rápido](#-inicio-rápido)
2. [Estructura de Ramas](#-estructura-de-ramas)
3. [Flujo de Trabajo Diario](#-flujo-de-trabajo-diario)
4. [Comandos por Desarrollador](#-comandos-por-desarrollador)
5. [Pull Requests](#-pull-requests)
6. [Resolución de Conflictos](#-resolución-de-conflictos)
7. [Protección de Ramas](#-protección-de-ramas)
8. [Automatización](#-automatización)

---

## 🎯 Inicio Rápido

### Configuración Inicial (Solo una vez)

```bash
# 1. Clonar el repositorio
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander

# 2. Ver todas las ramas
git branch -a

# 3. Cambiar a tu rama asignada
git checkout feature/tu-rama
```

### Tu Día en 5 Pasos

```bash
# 1️⃣ ACTUALIZAR (inicio del día)
git checkout feature/tu-rama
git pull origin feature/tu-rama
git pull origin develop

# 2️⃣ TRABAJAR (hacer cambios en el código)

# 3️⃣ GUARDAR (cada 1-2 horas)
git add .
git commit -m "feat: descripción del cambio"
git push origin feature/tu-rama

# 4️⃣ INTEGRAR (cuando termines funcionalidad)
# - Ir a GitHub
# - Crear Pull Request: feature/tu-rama → develop
# - Esperar 1 aprobación
# - Hacer merge

# 5️⃣ REPETIR
git pull origin develop
```

---

## 🌳 Estructura de Ramas

### Diagrama del Flujo

```
┌─────────────────────────────────────────────┐
│           MAIN (Producción)                 │
│         Código Estable Desplegado           │
└──────────────────▲──────────────────────────┘
                   │
            ┌──────┴──────┐
            │  Release PR  │ (2 aprobaciones)
            └──────▲──────┘
                   │
┌──────────────────┴──────────────────────────┐
│         DEVELOP (Integración)               │
│       Código Integrado y Probado            │
└───▲────▲────▲────▲────▲───────────────────┘
    │    │    │    │    │
  ┌─┴┐ ┌─┴┐ ┌─┴┐ ┌─┴┐ ┌─┴┐
  │PR│ │PR│ │PR│ │PR│ │PR│  (1 aprobación)
  └─▲┘ └─▲┘ └─▲┘ └─▲┘ └─▲┘
    │    │    │    │    │
┌───┴┐ ┌─┴──┐ ┌──┴─┐ ┌──┴──┐ ┌─────┴──┐
│Dev1│ │Dev2│ │Dev3│ │Dev4 │ │  Dev5  │
│API │ │ UI │ │ DB │ │Auth │ │ Docker │
└────┘ └────┘ └────┘ └─────┘ └────────┘
```

### Ramas Principales

- **`main`**: Producción. Solo código estable y listo para desplegar.
- **`develop`**: Integración. Aquí se integran todas las funcionalidades.

### Ramas de Funcionalidades

| Desarrollador | Rama | Responsabilidad |
|--------------|------|-----------------|
| **Dev 1** | `feature/backend-api` | API, endpoints, controladores |
| **Dev 2** | `feature/frontend-ui` | Componentes React, UI/UX |
| **Dev 3** | `feature/database` | Modelos, migraciones |
| **Dev 4** | `feature/authentication` | Login, registro, JWT |
| **Dev 5** | `feature/docker-deployment` | Docker, CI/CD |

---

## 🔄 Flujo de Trabajo Diario

### 🌅 Inicio del Día (TODOS)

```bash
# 1. Ir a la carpeta del proyecto
cd Comercio_En_Santander

# 2. Verificar en qué rama estás
git branch

# 3. Actualizar tu rama
git pull origin feature/tu-rama

# 4. Traer cambios de develop
git pull origin develop

# 5. Si hay conflictos, resuélvelos
```

### 💻 Durante el Desarrollo

```bash
# Ver qué archivos cambiaron
git status

# Agregar cambios
git add .
# O archivos específicos:
git add backend/src/Controllers/nuevo_controller.py

# Hacer commit
git commit -m "feat: agregar endpoint para productos"

# Subir cambios
git push origin feature/tu-rama
```

### 📝 Convenciones de Commits

Usa prefijos para claridad:

```bash
git commit -m "feat: agregar nueva funcionalidad"
git commit -m "fix: corregir bug en autenticación"
git commit -m "docs: actualizar documentación"
git commit -m "style: formatear código"
git commit -m "refactor: reestructurar componente"
git commit -m "test: agregar pruebas unitarias"
git commit -m "chore: actualizar dependencias"
```

---

## 👨‍💻 Comandos por Desarrollador

### 👤 Dev 1 - Backend API

**Rama:** `feature/backend-api`

```bash
# Configuración inicial
git checkout feature/backend-api

# Flujo diario
git pull origin feature/backend-api
git pull origin develop

# Después de cambios en backend/
git add backend/
git commit -m "feat: agregar endpoint para X"
git push origin feature/backend-api
```

**Áreas de trabajo:**
- `backend/main.py`
- `backend/src/Controllers/`
- `backend/src/Routes/`
- `backend/requirements.txt`

---

### 👤 Dev 2 - Frontend UI

**Rama:** `feature/frontend-ui`

```bash
# Configuración inicial
git checkout feature/frontend-ui

# Flujo diario
git pull origin feature/frontend-ui
git pull origin develop

# Después de cambios en frontend/
git add frontend/
git commit -m "feat: agregar componente X"
git push origin feature/frontend-ui
```

**Áreas de trabajo:**
- `frontend/src/componentes/`
- `frontend/src/App.tsx`
- `frontend/src/index.css`

---

### 👤 Dev 3 - Database

**Rama:** `feature/database`

```bash
# Configuración inicial
git checkout feature/database

# Flujo diario
git pull origin feature/database
git pull origin develop

# Después de cambios
git add backend/src/Models/
git add backend/migrations/
git commit -m "feat: agregar modelo de X"
git push origin feature/database
```

**Áreas de trabajo:**
- `backend/src/Models/`
- `backend/migrations/`

---

### 👤 Dev 4 - Authentication

**Rama:** `feature/authentication`

```bash
# Configuración inicial
git checkout feature/authentication

# Flujo diario
git pull origin feature/authentication
git pull origin develop

# Después de cambios
git add backend/src/Controllers/auth_controller.py
git add backend/src/Routes/auth_route.py
git commit -m "feat: implementar JWT"
git push origin feature/authentication
```

**Áreas de trabajo:**
- `backend/src/Controllers/auth_controller.py`
- `backend/src/Routes/auth_route.py`
- `frontend/src/componentes/auth/`

---

### 👤 Dev 5 - Docker/Deployment

**Rama:** `feature/docker-deployment`

```bash
# Configuración inicial
git checkout feature/docker-deployment

# Flujo diario
git pull origin feature/docker-deployment
git pull origin develop

# Después de cambios
git add docker-compose.yml
git add backend/Dockerfile
git add frontend/Dockerfile
git commit -m "feat: optimizar configuración Docker"
git push origin feature/docker-deployment
```

**Áreas de trabajo:**
- `docker-compose.yml`
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `.github/workflows/`

---

## 📋 Pull Requests

### Crear un Pull Request

1. **Asegúrate de que tu código funcione**
2. **Haz commit y push de todos tus cambios**
3. **Ve a GitHub:**
   - https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
   - Click "New Pull Request"
   - Base: `develop` ← Compare: `feature/tu-rama`
   - Agrega descripción clara
   - Solicita revisión del equipo

### Plantilla de PR

```markdown
## 📝 Descripción
Breve descripción de los cambios realizados.

## 🎯 Tipo de Cambio
- [ ] Nueva funcionalidad
- [ ] Corrección de bug
- [ ] Mejora de código
- [ ] Actualización de documentación

## ✅ Checklist
- [ ] El código compila sin errores
- [ ] Las pruebas pasan correctamente
- [ ] He probado localmente los cambios
- [ ] He actualizado la documentación
```

### Revisar Pull Requests

```bash
# Para probar el código de un PR:
git fetch origin
git checkout feature/rama-del-compañero
# Probar el código
git checkout feature/tu-rama
```

---

## ⚠️ Resolución de Conflictos

### Cuando aparece un conflicto

```bash
# Actualizar tu rama
git pull origin develop

# Si hay conflictos, Git te lo dirá:
# CONFLICT (content): Merge conflict in archivo.py
```

### Pasos para resolver

1. **Abrir el archivo con conflicto**
2. **Buscar las marcas de conflicto:**

```python
<<<<<<< HEAD
# Tu código
tu_variable = "tu_valor"
=======
# Código de otro desarrollador
tu_variable = "otro_valor"
>>>>>>> develop
```

3. **Decidir qué código mantener:**

```python
# Opción 1: Mantener tu código
tu_variable = "tu_valor"

# Opción 2: Mantener el otro código
tu_variable = "otro_valor"

# Opción 3: Combinar ambos (si tiene sentido)
tu_variable = "valor_combinado"
```

4. **Eliminar las marcas de conflicto** (`<<<<<<<`, `=======`, `>>>>>>>`)

5. **Guardar y hacer commit:**

```bash
git add archivo.py
git commit -m "fix: resolver conflicto en archivo.py"
git push origin feature/tu-rama
```

---

## 🔐 Protección de Ramas

### Configurar en GitHub

1. **Ir a Settings → Branches**
2. **Proteger `main`:**
   - Require pull request reviews (2 aprobaciones)
   - Require status checks to pass
   - Require conversation resolution
   - Do not allow bypassing settings

3. **Proteger `develop`:**
   - Require pull request reviews (1 aprobación)
   - Require conversation resolution

### Reglas Configuradas

```
┌─────────────────────────────────────────────┐
│ main (Producción)                           │
│ ✅ 2 aprobaciones requeridas                │
│ ✅ Tests deben pasar                        │
│ ✅ Sin push directo                         │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ develop (Integración)                       │
│ ✅ 1 aprobación requerida                   │
│ ✅ Tests deben pasar                        │
│ ✅ Sin push directo                         │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ feature/* (Desarrollo)                      │
│ ✅ Push libre                               │
│ ✅ Commits frecuentes                       │
└─────────────────────────────────────────────┘
```

---

## 🤖 Automatización

### GitHub Actions Configurado

**Archivo:** `.github/workflows/ci.yml`

### Auto-crear PR

Cuando haces push a `feature/*`:
- ✅ Se crea automáticamente el PR a `develop`
- ✅ Se notifica al equipo
- ❌ NO se hace merge automático (requiere aprobación)

### Auto-merge

Cuando un PR es aprobado:
- ✅ Si los tests pasan
- ✅ Si no hay conflictos
- ✅ Se hace merge automático
- ✅ Se elimina la rama feature

### Release Semanal

Cada viernes a las 5pm:
- ✅ Se crea PR de `develop` → `main`
- ❌ NO se hace merge sin 2 aprobaciones

---

## 🎯 Estrategias de Trabajo

### Enfoque 1: Por Área Técnica (Inicio del Proyecto)

Ideal para establecer la estructura base:

```
feature/backend-api        → Configurar backend
feature/frontend-ui        → Configurar frontend  
feature/database          → Configurar base de datos
feature/authentication    → Sistema de auth
feature/docker-deployment → Infraestructura
```

### Enfoque 2: Por Funcionalidad (Desarrollo Normal)

Después del setup:

```
feature/productos          → Sistema completo de productos
feature/carrito           → Carrito de compras
feature/pagos             → Pasarela de pagos
feature/notificaciones    → Sistema de emails
```

**Cualquier desarrollador puede trabajar en cualquier funcionalidad.**

---

## 📊 Ejemplo Real: Sistema de Productos

### 📅 Día 1 - Database

```bash
# Dev 3
git checkout feature/database
# Crear modelo Producto
git add backend/src/Models/producto_model.py
git commit -m "feat: modelo Producto"
git push origin feature/database
# Crear PR a develop → Merge
```

### 📅 Día 2 - Backend API

```bash
# Dev 1
git pull origin develop  # Obtiene el modelo
git checkout feature/backend-api
# Crear endpoints CRUD
git add backend/src/Controllers/producto_controller.py
git commit -m "feat: endpoints CRUD productos"
git push origin feature/backend-api
# Crear PR a develop → Merge
```

### 📅 Día 3 - Frontend

```bash
# Dev 2
git pull origin develop  # Obtiene API
git checkout feature/frontend-ui
# Crear componente
git add frontend/src/componentes/Productos.tsx
git commit -m "feat: componente productos"
git push origin feature/frontend-ui
# Crear PR a develop → Merge
```

### 📅 Día 4 - Testing

```bash
# Todos actualizan
git pull origin develop
# Probar integración completa
```

---

## 🆘 Comandos de Emergencia

### Deshacer último commit (no pusheado)

```bash
git reset --soft HEAD~1
# Los cambios quedan en staging
```

### Deshacer cambios locales

```bash
# Un archivo específico
git checkout -- archivo.py

# Todos los cambios
git reset --hard HEAD
```

### Traer cambios de otra rama

```bash
git checkout feature/tu-rama
git cherry-pick <commit-hash>
```

### Actualizar rama con develop (rebase)

```bash
git checkout feature/tu-rama
git rebase develop
# Resolver conflictos si hay
git rebase --continue
git push -f origin feature/tu-rama
```

---

## 📚 Recursos Adicionales

### Configuración del Entorno

**Backend (Python/FastAPI):**
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1  # PowerShell
pip install -r requirements.txt
```

**Frontend (React/TypeScript):**
```bash
cd frontend
npm install
npm run dev
```

**Docker:**
```bash
docker-compose up -d
```

### Links Útiles

- **Repositorio:** https://github.com/AlexisJaimes25/Comercio_En_Santander
- **Pull Requests:** https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
- **Issues:** https://github.com/AlexisJaimes25/Comercio_En_Santander/issues

---

## 🎓 Mejores Prácticas

### ✅ Hacer

- Commits frecuentes con mensajes claros
- Pull de `develop` al inicio del día
- Probar código localmente antes de push
- Revisar PRs de compañeros
- Resolver conflictos pronto
- Mantener ramas actualizadas

### ❌ Evitar

- Push directo a `main` o `develop`
- Commits con mensaje "test" o "fix"
- Dejar conflictos sin resolver
- Trabajar varios días sin integrar
- Ignorar revisiones de código
- Mezclar múltiples funcionalidades en un PR

---

## 🎯 Checklist Diario

```markdown
- [ ] Actualizar rama local (git pull)
- [ ] Traer cambios de develop
- [ ] Trabajar en código
- [ ] Probar localmente
- [ ] Hacer commit con mensaje claro
- [ ] Push a mi rama
- [ ] Crear PR si terminé funcionalidad
- [ ] Revisar PRs de compañeros
```

---

## 📞 Soporte

Si tienes dudas o problemas:

1. Revisa esta guía
2. Pregunta en el chat del equipo
3. Consulta con el líder técnico
4. Revisa la documentación de Git: https://git-scm.com/doc

---

**¡Éxito en el desarrollo! 🚀**
