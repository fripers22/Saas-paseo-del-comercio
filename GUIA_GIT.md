# 📋 Guía de Trabajo con Git - Proyecto Comercio en Santander

## 🌳 Estructura de Ramas

### Ramas Principales
- **`main`**: Rama de producción. Solo contiene código estable y listo para desplegar.
- **`develop`**: Rama de integración. Aquí se integran todas las funcionalidades antes de ir a producción.

### Ramas de Funcionalidades (Features)
1. **`feature/backend-api`**: Desarrollo del backend con FastAPI
2. **`feature/frontend-ui`**: Desarrollo del frontend con React + TypeScript
3. **`feature/database`**: Modelos de base de datos, migraciones y esquemas
4. **`feature/authentication`**: Sistema de autenticación y autorización
5. **`feature/docker-deployment`**: Configuración de Docker y deployment

---

## 👥 Asignación de Ramas por Desarrollador

Cada desarrollador trabajará principalmente en una rama específica:

| Desarrollador | Rama Principal | Responsabilidad |
|--------------|----------------|-----------------|
| Dev 1 | `feature/backend-api` | Endpoints, controladores, lógica de negocio |
| Dev 2 | `feature/frontend-ui` | Componentes React, diseño UI/UX |
| Dev 3 | `feature/database` | Modelos, migraciones, relaciones |
| Dev 4 | `feature/authentication` | Login, registro, JWT, permisos |
| Dev 5 | `feature/docker-deployment` | Docker, CI/CD, infraestructura |

---

## 🚀 Flujo de Trabajo (Workflow)

### 1️⃣ Configuración Inicial (Solo una vez)

```bash
# Clonar el repositorio
git clone https://github.com/AlexisJaimes25/Comercio_En_Santander.git
cd Comercio_En_Santander

# Ver todas las ramas disponibles
git branch -a

# Cambiar a tu rama asignada (ejemplo: feature/backend-api)
git checkout feature/backend-api
```

### 2️⃣ Antes de Empezar a Trabajar (Diariamente)

```bash
# Asegurarte de estar en tu rama
git checkout feature/tu-rama

# Actualizar tu rama local con los últimos cambios del servidor
git pull origin feature/tu-rama

# Obtener cambios de develop (para mantener tu rama actualizada)
git pull origin develop
```

### 3️⃣ Durante el Desarrollo

```bash
# Verificar qué archivos has modificado
git status

# Agregar archivos modificados
git add .
# O agregar archivos específicos
git add ruta/del/archivo.py

# Hacer commit con mensaje descriptivo
git commit -m "feat: agregar endpoint para crear tienda"

# Subir cambios a tu rama en GitHub
git push origin feature/tu-rama
```

### 4️⃣ Cuando Termines una Funcionalidad

1. **Asegúrate de que tu código funcione correctamente**
2. **Haz commit y push de todos tus cambios**
3. **Crea un Pull Request en GitHub**:
   - Ve a: https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
   - Click en "New Pull Request"
   - Base: `develop` ← Compare: `feature/tu-rama`
   - Agrega descripción de los cambios
   - Solicita revisión del equipo

### 5️⃣ Revisar Pull Requests de Otros

- Revisa el código de tus compañeros
- Deja comentarios constructivos
- Aprueba si todo está correcto

---

## 📝 Convenciones de Mensajes de Commit

Usa prefijos para que los commits sean más claros:

```
feat: nueva funcionalidad
fix: corrección de bug
docs: cambios en documentación
style: formato, espacios (sin cambios de código)
refactor: refactorización de código
test: agregar o modificar tests
chore: tareas de mantenimiento
```

**Ejemplos:**
```bash
git commit -m "feat: agregar modelo de Producto"
git commit -m "fix: corregir validación de email"
git commit -m "docs: actualizar README con instrucciones"
```

---

## 🆘 Comandos Útiles

### Ver el estado actual
```bash
git status
```

### Ver historial de commits
```bash
git log --oneline --graph
```

### Deshacer cambios no guardados
```bash
git checkout -- nombre-archivo
```

### Deshacer último commit (pero mantener cambios)
```bash
git reset --soft HEAD~1
```

### Ver diferencias entre archivos
```bash
git diff
```

### Cambiar entre ramas
```bash
git checkout nombre-rama
```

### Crear una nueva rama desde tu rama actual
```bash
git checkout -b feature/mi-nueva-funcionalidad
```

---

## 🔥 Resolver Conflictos

Si al hacer `git pull` aparecen conflictos:

1. **Abre los archivos con conflictos** (Git los marca)
2. **Busca las líneas con** `<<<<<<<`, `=======`, `>>>>>>>`
3. **Edita el archivo** dejando solo el código correcto
4. **Guarda el archivo**
5. **Marca el conflicto como resuelto:**
   ```bash
   git add archivo-con-conflicto
   git commit -m "fix: resolver conflicto en archivo X"
   git push
   ```

---

## ⚠️ Reglas Importantes

1. ❌ **NUNCA** hagas `git push -f` (force push) sin consultar al equipo
2. ✅ **SIEMPRE** haz pull antes de empezar a trabajar
3. ✅ **NUNCA** trabajes directamente en `main` o `develop`
4. ✅ **SIEMPRE** usa Pull Requests para integrar código
5. ✅ **Mantén commits pequeños** y con mensajes descriptivos
6. ✅ **Comunica al equipo** si haces cambios que afectan a otros

---

## 📞 ¿Necesitas Ayuda?

- **Problemas con Git**: Consulta con el equipo antes de forzar cambios
- **Conflictos complejos**: Pide ayuda, mejor preguntar que romper código
- **Dudas sobre el flujo**: Revisa esta guía o pregunta en el grupo

---

## 🎯 Resumen Rápido para Desarrollo Diario

```bash
# 1. Actualizar tu rama
git checkout feature/tu-rama
git pull origin feature/tu-rama
git pull origin develop

# 2. Trabajar en tu código
# ... hacer cambios ...

# 3. Guardar cambios
git add .
git commit -m "feat: descripción de lo que hiciste"
git push origin feature/tu-rama

# 4. Cuando termines: crear Pull Request en GitHub
```

---

## 📊 Diagrama del Flujo de Trabajo

```
main (producción)
  ↑
  │ (merge cuando todo esté listo)
  │
develop (integración)
  ↑
  ├─── feature/backend-api (Dev 1)
  ├─── feature/frontend-ui (Dev 2)
  ├─── feature/database (Dev 3)
  ├─── feature/authentication (Dev 4)
  └─── feature/docker-deployment (Dev 5)
```

---

¡Buena suerte con el desarrollo! 🚀
