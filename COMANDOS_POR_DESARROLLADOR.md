# 🔧 Comandos Específicos por Desarrollador

## 👤 Desarrollador 1 - Backend API

**Rama:** `feature/backend-api`

### Configuración Inicial
```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
git checkout feature/backend-api
```

### Flujo Diario
```bash
# Actualizar antes de trabajar
git pull origin feature/backend-api
git pull origin develop

# Después de hacer cambios en backend/
git add backend/
git commit -m "feat: agregar endpoint para X"
git push origin feature/backend-api
```

### Áreas de Trabajo
- `backend/main.py`
- `backend/src/Controllers/`
- `backend/src/Routes/`
- `backend/requirements.txt`

---

## 👤 Desarrollador 2 - Frontend UI

**Rama:** `feature/frontend-ui`

### Configuración Inicial
```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
git checkout feature/frontend-ui
```

### Flujo Diario
```bash
# Actualizar antes de trabajar
git pull origin feature/frontend-ui
git pull origin develop

# Después de hacer cambios en frontend/
git add frontend/
git commit -m "feat: agregar componente X"
git push origin feature/frontend-ui
```

### Áreas de Trabajo
- `frontend/src/componentes/`
- `frontend/src/App.tsx`
- `frontend/src/index.css`
- `frontend/public/`

---

## 👤 Desarrollador 3 - Database

**Rama:** `feature/database`

### Configuración Inicial
```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
git checkout feature/database
```

### Flujo Diario
```bash
# Actualizar antes de trabajar
git pull origin feature/database
git pull origin develop

# Después de hacer cambios en modelos o migraciones
git add backend/src/Models/
git add backend/migrations/
git commit -m "feat: agregar modelo de X"
git push origin feature/database
```

### Áreas de Trabajo
- `backend/src/Models/`
- `backend/migrations/`
- Scripts SQL si es necesario

---

## 👤 Desarrollador 4 - Authentication

**Rama:** `feature/authentication`

### Configuración Inicial
```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
git checkout feature/authentication
```

### Flujo Diario
```bash
# Actualizar antes de trabajar
git pull origin feature/authentication
git pull origin develop

# Después de hacer cambios
git add backend/src/Controllers/auth_controller.py
git add backend/src/Routes/auth_route.py
git add frontend/src/componentes/auth/
git add frontend/src/contextos/ContextoAuth.tsx
git commit -m "feat: implementar autenticación con JWT"
git push origin feature/authentication
```

### Áreas de Trabajo
- `backend/src/Controllers/auth_controller.py`
- `backend/src/Routes/auth_route.py`
- `backend/src/Models/user_model.py`
- `backend/src/Models/rol_model.py`
- `frontend/src/componentes/auth/`
- `frontend/src/contextos/ContextoAuth.tsx`

---

## 👤 Desarrollador 5 - Docker & Deployment

**Rama:** `feature/docker-deployment`

### Configuración Inicial
```bash
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander
git checkout feature/docker-deployment
```

### Flujo Diario
```bash
# Actualizar antes de trabajar
git pull origin feature/docker-deployment
git pull origin develop

# Después de hacer cambios
git add docker-compose.yml
git add backend/Dockerfile
git add frontend/Dockerfile
git add .github/
git commit -m "feat: optimizar configuración de Docker"
git push origin feature/docker-deployment
```

### Áreas de Trabajo
- `docker-compose.yml`
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `.github/workflows/` (CI/CD)
- Configuración de nginx si es necesario

---

## 🔄 Sincronización Entre Ramas

### Si necesitas código de otra rama

**Ejemplo:** Frontend necesita cambios del Backend

```bash
# Estando en tu rama (ej: feature/frontend-ui)
git checkout feature/frontend-ui

# Traer cambios específicos de otra rama
git pull origin feature/backend-api

# Si hay conflictos, resuélvelos y luego:
git add .
git commit -m "merge: integrar cambios de backend-api"
git push origin feature/frontend-ui
```

### Mejor práctica: Usar develop como punto común

```bash
# Primero, el backend hace merge a develop
# Luego, el frontend actualiza desde develop
git checkout feature/frontend-ui
git pull origin develop
```

---

## 📦 Crear Pull Request

Cuando termines una funcionalidad:

1. **Asegúrate de que todo funciona:**
   ```bash
   # Para backend
   cd backend
   python main.py
   
   # Para frontend
   cd frontend
   npm run dev
   ```

2. **Haz commit y push:**
   ```bash
   git add .
   git commit -m "feat: funcionalidad completada"
   git push origin feature/tu-rama
   ```

3. **Ve a GitHub:**
   - https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
   - Click "New Pull Request"
   - Base: `develop` ← Compare: `feature/tu-rama`
   - Describe los cambios
   - Asigna revisores

---

## 🚨 Solución de Problemas Comunes

### Error: "Updates were rejected"
```bash
# Alguien hizo push antes que tú
git pull origin feature/tu-rama
# Resuelve conflictos si los hay
git push origin feature/tu-rama
```

### Error: "Your branch is behind"
```bash
git pull origin feature/tu-rama
```

### Olvidaste en qué rama estás
```bash
git branch
# La rama con * es la actual
```

### Ver qué cambios has hecho
```bash
git status
git diff
```

### Deshacer cambios no guardados
```bash
# Para un archivo específico
git checkout -- nombre-archivo

# Para todos los archivos
git reset --hard
```

---

## 📊 Verificar Estado del Proyecto

### Ver todas las ramas
```bash
git branch -a
```

### Ver historial de commits
```bash
git log --oneline --graph --all
```

### Ver quién modificó cada línea
```bash
git blame nombre-archivo
```

---

## 🎯 Checklist Antes de Hacer Push

- [ ] Mi código funciona correctamente
- [ ] No hay errores en consola
- [ ] Hice `git pull` antes de empezar
- [ ] El mensaje del commit es descriptivo
- [ ] Solo subo archivos relevantes (no subo node_modules, __pycache__, etc.)
- [ ] Revisé los cambios con `git diff`

---

## 💡 Tips Adicionales

### Trabajar en una sub-tarea
```bash
# Crear rama desde tu feature branch
git checkout feature/tu-rama
git checkout -b feature/tu-rama-subtarea
# Trabajar y hacer commits
# Cuando termines, hacer merge a tu rama principal
git checkout feature/tu-rama
git merge feature/tu-rama-subtarea
git push origin feature/tu-rama
```

### Ver cambios sin hacer merge
```bash
git diff feature/tu-rama..develop
```

### Guardar cambios temporalmente
```bash
# Si necesitas cambiar de rama pero tienes cambios sin commit
git stash
git checkout otra-rama
# Hacer lo que necesites
git checkout tu-rama
git stash pop
```

---

## 📞 Contacto de Emergencia

Si algo sale mal:
1. **NO hagas** `git push -f`
2. **Haz** una captura de pantalla del error
3. **Comparte** con el equipo en el grupo
4. **Espera** ayuda antes de forzar cambios

---

¡Feliz coding! 💻✨
