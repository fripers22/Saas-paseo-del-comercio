# 🔐 Guía: Proteger Ramas en GitHub

## ⚠️ Importante: Configurar Protección de Ramas

Esta configuración evita que alguien haga `git push` directo a las ramas principales. Todo cambio deberá pasar por Pull Request y revisión.

---

## 📋 Pasos para Proteger las Ramas

### 1️⃣ Ir a la Configuración del Repositorio

1. **Abre tu navegador** y ve a:
   ```
   https://github.com/AlexisJaimes25/Comercio_En_Santander
   ```

2. **Click en "Settings"** (Configuración) en la parte superior
   - Está en la barra de navegación del repositorio
   - Si no ves "Settings", verifica que hayas iniciado sesión

3. **En el menú lateral izquierdo**, busca y haz click en:
   - **"Branches"** (Ramas)
   - Generalmente está en la sección "Code and automation"

---

### 2️⃣ Proteger la Rama `main` (Producción)

1. **Click en el botón "Add branch protection rule"** (Agregar regla de protección)
   - O si ya hay reglas, click en "Add rule"

2. **En "Branch name pattern"** escribe:
   ```
   main
   ```

3. **Marca las siguientes opciones:**

   #### ✅ Opciones Obligatorias:
   
   - **☑️ Require a pull request before merging**
     - ☑️ Require approvals: **2** (selecciona 2 aprobaciones)
     - ☑️ Dismiss stale pull request approvals when new commits are pushed
     - ☑️ Require review from Code Owners (opcional)
   
   - **☑️ Require status checks to pass before merging** (opcional, si tienes CI/CD)
     - ☑️ Require branches to be up to date before merging
   
   - **☑️ Require conversation resolution before merging**
     - Obliga a resolver todos los comentarios antes de hacer merge
   
   - **☑️ Require signed commits** (opcional, pero recomendado)
   
   - **☑️ Require linear history** (opcional)
     - Mantiene el historial limpio sin merge commits complejos
   
   - **☑️ Include administrators**
     - ⚠️ **IMPORTANTE**: Marca esto para que las reglas apliquen a todos, incluso administradores

   #### ❌ Restricciones Adicionales:
   
   - **☑️ Lock branch** (opcional)
     - Solo lectura, nadie puede hacer push
   
   - **☑️ Do not allow bypassing the above settings**
     - Nadie puede saltarse las reglas

4. **Scroll hacia abajo** y haz click en **"Create"** o **"Save changes"**

---

### 3️⃣ Proteger la Rama `develop` (Integración)

1. **Repite el proceso**, pero ahora en "Branch name pattern" escribe:
   ```
   develop
   ```

2. **Marca las siguientes opciones** (un poco más permisivas que main):

   #### ✅ Opciones para `develop`:
   
   - **☑️ Require a pull request before merging**
     - ☑️ Require approvals: **1** (solo 1 aprobación)
     - ☑️ Dismiss stale pull request approvals when new commits are pushed
   
   - **☑️ Require conversation resolution before merging**
   
   - **☑️ Include administrators**
     - ⚠️ **IMPORTANTE**: Marca esto también

3. **Click en "Create"** o **"Save changes"**

---

### 4️⃣ Proteger las Ramas Feature (Opcional pero Recomendado)

Si quieres proteger TODAS las ramas de funcionalidades a la vez:

1. **Crear nueva regla** con el patrón:
   ```
   feature/*
   ```

2. **Marca solo:**
   - **☑️ Require a pull request before merging**
     - Require approvals: **1**

3. **Click en "Create"**

---

## 🎯 Resultado Final

Una vez configurado, verás algo así en la página de Branches:

```
Branch protection rules:
✅ main              - 2 approvals required
✅ develop           - 1 approval required
✅ feature/*         - 1 approval required (opcional)
```

---

## 🚫 ¿Qué Sucede Ahora?

### ❌ Lo que YA NO se podrá hacer:

```bash
# Esto será RECHAZADO:
git checkout main
git commit -m "cambio directo"
git push origin main
# ❌ ERROR: remote: error: GH006: Protected branch update failed
```

### ✅ Lo que SÍ se debe hacer:

```bash
# 1. Trabajar en tu rama feature
git checkout feature/mi-rama
git add .
git commit -m "feat: mi cambio"
git push origin feature/mi-rama

# 2. Crear Pull Request en GitHub
# 3. Esperar aprobación del equipo
# 4. Hacer merge desde la interfaz de GitHub
```

---

## 📸 Referencias Visuales

### Ubicación de Settings > Branches:
```
GitHub Repo
├── Code
├── Issues
├── Pull requests
├── Actions
├── Projects
├── Wiki
├── Security
├── Insights
└── Settings ← Click aquí
    └── Branches ← Luego aquí
```

### Opciones Importantes para `main`:
```
Branch protection rule for main:

☑️ Require a pull request before merging
   ☑️ Require approvals: [2]
   ☑️ Dismiss stale pull request approvals

☑️ Require conversation resolution before merging

☑️ Include administrators ← ¡IMPORTANTE!

☑️ Do not allow bypassing the above settings
```

---

## 🔍 Verificar que Funcionó

### Prueba 1: Intentar push directo a main
```bash
git checkout main
echo "test" >> test.txt
git add test.txt
git commit -m "test"
git push origin main
```

**Resultado esperado:**
```
remote: error: GH006: Protected branch update failed for refs/heads/main
❌ Push RECHAZADO ← ¡Funcionó!
```

### Prueba 2: Hacer Push a una rama feature
```bash
git checkout feature/backend-api
echo "test" >> test.txt
git add test.txt
git commit -m "test"
git push origin feature/backend-api
```

**Resultado esperado:**
```
✅ Push exitoso ← ¡Correcto!
```

---

## 📞 Problemas Comunes

### "No veo la opción Settings"
→ Necesitas ser **Owner** o tener permisos de **Admin** en el repositorio

### "Las reglas no aplican a mí"
→ Verifica que marcaste **"Include administrators"**

### "Quiero deshacer la protección"
→ Ve a Settings > Branches > Click en "Delete" en la regla que quieras eliminar

### "¿Puedo editar las reglas después?"
→ Sí, click en "Edit" junto a cada regla

---

## ⚙️ Configuración Recomendada por Rama

### Para `main` (Producción):
```
✅ Require pull request: 2 approvals
✅ Dismiss stale reviews
✅ Require conversation resolution
✅ Include administrators
✅ No bypassing
```

### Para `develop` (Integración):
```
✅ Require pull request: 1 approval
✅ Require conversation resolution
✅ Include administrators
```

### Para `feature/*` (Funcionalidades):
```
✅ Require pull request: 1 approval
```

---

## 🎓 Consejos Adicionales

1. **Siempre incluir administradores** en las reglas (nadie está exento)
2. **Requerir resolución de comentarios** evita que se ignoren sugerencias
3. **2 aprobaciones para main** asegura calidad en producción
4. **1 aprobación para develop** mantiene agilidad sin sacrificar revisión
5. **Proteger feature/*** evita pushes directos accidentales

---

## 📊 Flujo Completo con Protección

```
Developer → feature/mi-rama (puede hacer push)
                ↓
         Pull Request a develop
                ↓
      🔒 Requiere 1 aprobación 🔒
                ↓
         Merge a develop
                ↓
         Pull Request a main
                ↓
      🔒 Requiere 2 aprobaciones 🔒
                ↓
         Merge a main (producción)
```

---

## ✅ Checklist de Configuración

- [ ] Acceder a Settings > Branches
- [ ] Crear regla para `main` con 2 aprobaciones
- [ ] Crear regla para `develop` con 1 aprobación
- [ ] Marcar "Include administrators" en ambas
- [ ] Marcar "Require conversation resolution"
- [ ] (Opcional) Crear regla para `feature/*`
- [ ] Probar que no se puede hacer push directo a main
- [ ] Informar al equipo sobre las nuevas reglas

---

## 🔗 Enlaces Directos

- **Configurar protección:** https://github.com/AlexisJaimes25/Comercio_En_Santander/settings/branches
- **Ver Pull Requests:** https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
- **Documentación GitHub:** https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches

---

## 🎯 Resumen en 30 Segundos

1. Ve a **Settings > Branches**
2. Click **"Add branch protection rule"**
3. Escribe **`main`**
4. Marca **"Require pull request"** con **2 approvals**
5. Marca **"Include administrators"**
6. Click **"Create"**
7. Repite para **`develop`** con **1 approval**

¡Listo! 🔒 Tus ramas están protegidas.

---

**Última actualización:** 6 de noviembre de 2025
