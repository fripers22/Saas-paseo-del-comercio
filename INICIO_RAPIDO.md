# 🎯 Inicio Rápido - Para Nuevos Desarrolladores

## 🚀 Primeros Pasos (5 minutos)

### 1️⃣ Clonar el Repositorio

Abre tu terminal (PowerShell, CMD o Git Bash) y ejecuta:

```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
```

Espera a que se descargue todo el código.

### 2️⃣ Entrar al Proyecto

```bash
cd Comercio_En_Santander
```

### 3️⃣ Verificar las Ramas Disponibles

```bash
git branch -a
```

Verás algo como:
```
* main
  remotes/origin/develop
  remotes/origin/feature/backend-api
  remotes/origin/feature/frontend-ui
  remotes/origin/feature/database
  remotes/origin/feature/authentication
  remotes/origin/feature/docker-deployment
```

### 4️⃣ Cambiar a Tu Rama Asignada

**Si eres Dev 1 (Backend):**
```bash
git checkout feature/backend-api
```

**Si eres Dev 2 (Frontend):**
```bash
git checkout feature/frontend-ui
```

**Si eres Dev 3 (Database):**
```bash
git checkout feature/database
```

**Si eres Dev 4 (Authentication):**
```bash
git checkout feature/authentication
```

**Si eres Dev 5 (Docker/Deployment):**
```bash
git checkout feature/docker-deployment
```

### 5️⃣ Verificar que Estás en Tu Rama

```bash
git branch
```

Deberías ver un asterisco (*) junto a tu rama.

---

## 📖 Lee la Documentación

Abre estos archivos en tu editor:

1. **GUIA_GIT.md** - Flujo de trabajo completo
2. **COMANDOS_POR_DESARROLLADOR.md** - Comandos para tu rol específico
3. **README.md** - Información general del proyecto

---

## 💻 Configurar el Entorno de Desarrollo

### Para Backend (Python/FastAPI):

```bash
cd backend
python -m venv venv
# En Windows PowerShell:
.\venv\Scripts\Activate.ps1
# En Windows CMD:
.\venv\Scripts\activate.bat
# En Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
```

### Para Frontend (React/TypeScript):

```bash
cd frontend
npm install
```

---

## 🎨 Abrir el Proyecto en VS Code

```bash
code .
```

O simplemente abre VS Code y selecciona "Abrir Carpeta" → Selecciona `Comercio_En_Santander`

---

## 🔥 Primer Día de Trabajo

### Rutina Matutina (SIEMPRE):

```bash
# 1. Asegúrate de estar en tu rama
git checkout feature/tu-rama

# 2. Actualiza tu rama con los últimos cambios
git pull origin feature/tu-rama

# 3. Actualiza con cambios de develop
git pull origin develop

# 4. Verifica que todo esté bien
git status
```

### Durante el Día:

1. **Haz cambios en tu código**
2. **Prueba que funcione**
3. **Guarda frecuentemente:**

```bash
# Ver qué archivos cambiaste
git status

# Agregar archivos modificados
git add .

# Hacer commit
git commit -m "feat: descripción breve de lo que hiciste"

# Subir a GitHub
git push origin feature/tu-rama
```

### Al Terminar el Día:

```bash
# Asegúrate de que todo esté subido
git status

# Si hay cambios pendientes
git add .
git commit -m "feat: trabajo del día"
git push origin feature/tu-rama
```

---

## ⚡ Atajos Rápidos

### Ver estado actual:
```bash
git status
```

### Ver en qué rama estás:
```bash
git branch
```

### Ver últimos commits:
```bash
git log --oneline -5
```

### Actualizar todo:
```bash
git pull origin feature/tu-rama
```

---

## 🆘 Problemas Comunes

### "Permission denied"
→ Necesitas configurar tu cuenta de GitHub en Git:
```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email@example.com"
```

### "Updates were rejected"
→ Alguien hizo cambios antes que tú:
```bash
git pull origin feature/tu-rama
# Resuelve conflictos si aparecen
git push origin feature/tu-rama
```

### "Your branch is behind"
→ Tu rama está desactualizada:
```bash
git pull origin feature/tu-rama
```

### Olvidé en qué rama estoy
```bash
git branch
# La que tiene * es la actual
```

---

## 📞 ¿Necesitas Ayuda?

1. **Lee primero:** `GUIA_GIT.md`
2. **Busca tu rol:** `COMANDOS_POR_DESARROLLADOR.md`
3. **Pregunta al equipo:** Mejor preguntar que romper algo
4. **Google es tu amigo:** "git cómo hacer..."

---

## ✅ Checklist del Primer Día

- [ ] Clonaste el repositorio
- [ ] Te cambiaste a tu rama asignada
- [ ] Instalaste las dependencias (backend o frontend)
- [ ] Abriste el proyecto en tu editor
- [ ] Leíste la documentación
- [ ] Hiciste tu primer commit de prueba
- [ ] Pudiste hacer push exitosamente

---

## 🎓 Conceptos Básicos de Git

### Ramas (Branches)
→ Son como "copias paralelas" del código donde puedes trabajar sin afectar a otros.

### Commit
→ Es como "guardar" una versión de tu código con un mensaje.

### Push
→ Subir tus commits a GitHub.

### Pull
→ Descargar los cambios más recientes de GitHub.

### Pull Request (PR)
→ Solicitar que tu código sea revisado e integrado a develop.

---

## 🚀 Workflow Visual

```
1. git pull           → Descarga cambios
2. Trabajar          → Editar código
3. git add .         → Preparar archivos
4. git commit -m     → Guardar cambios
5. git push          → Subir a GitHub
6. Crear PR          → Cuando termines función
```

---

## 🌟 Tips para Triunfar

1. **Haz commits frecuentes** - No esperes días
2. **Mensajes descriptivos** - "feat: agregar login" mejor que "cambios"
3. **Comunícate** - Avisa si modificas algo importante
4. **Pide ayuda** - Es mejor preguntar que arreglar desastres
5. **Lee el código** - Revisa lo que hacen tus compañeros

---

## 🎯 Meta de la Primera Semana

- [ ] Familiarizarte con el código
- [ ] Hacer al menos 5 commits
- [ ] Revisar un Pull Request de un compañero
- [ ] Tener tu rama actualizada diariamente

---

¡Bienvenido al equipo! 🎉

**Recuerda:** Todos estamos aprendiendo. Es normal cometer errores. Lo importante es aprender de ellos.

**Repositorio:** https://github.com/AlexisJaimes25/Comercio_En_Santander
