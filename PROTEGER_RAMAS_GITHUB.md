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

   #### 🔍 Opciones Avanzadas (pueden estar al final de la página):
   
   - **⚠️ "Do not allow bypassing the above settings"** 
     - Esta opción reemplaza "Include administrators" en versiones nuevas
     - Asegura que NADIE (ni admins) pueda saltarse las reglas
     - **Scroll hasta el FINAL de la página** para encontrarla
   
   - **☑️ "Allow force pushes"** → Dejar DESMARCADO ❌
     - No permitir push forzado

   #### ❌ Restricciones Adicionales (al final de la página):
   
   - **☑️ Lock branch** (opcional)
     - Solo lectura, nadie puede hacer push
   
   - **IMPORTANTE**: Busca al final de todas las opciones:
     - **"Do not allow bypassing the above settings"** ← Marca esto
     - Esta opción hace que las reglas apliquen a TODOS (incluso administradores)
     - Si no la ves, es posible que necesites permisos de Owner del repositorio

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
   
   - **IMPORTANTE**: Busca al final de todas las opciones:
     - **"Do not allow bypassing the above settings"** ← Marca esto si aparece
     - Esta hace que las reglas apliquen a TODOS (incluso admins)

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

## � ¿Dónde está "Include administrators" o equivalente?

### 📍 Ubicación en GitHub (puede variar según la versión):

La opción para aplicar reglas a administradores ha cambiado de nombre y ubicación:

#### **Versión Antigua (GitHub pre-2023):**
- Se llamaba: **"Include administrators"**
- Ubicación: En la mitad de las opciones

#### **Versión Nueva (GitHub 2023+):**
- Se llama: **"Do not allow bypassing the above settings"**
- Ubicación: **Al FINAL de TODAS las opciones** (necesitas hacer scroll)
- Alternativa: **"Allow specified actors to bypass"** (debe estar VACÍA)

### 🔎 Cómo Encontrarla:

1. En la página de Branch protection rule
2. **Marca todas las opciones necesarias primero** (pull requests, approvals, etc.)
3. **Scroll hacia ABAJO hasta el FINAL**
4. Busca una sección llamada **"Rules applied to everyone including administrators"**
5. O busca: **"Do not allow bypassing the above settings"**

### ⚠️ Si NO aparece esta opción:

**Razón 1: Permisos Insuficientes**
- Solo el **Owner** del repositorio puede ver/modificar esta opción
- Si eres colaborador (incluso con permisos de admin), no la verás
- **Solución**: Pide al owner del repo que la configure

**Razón 2: Tipo de Cuenta**
- Repositorios personales vs. Organizaciones tienen diferentes opciones
- Las **Organizations** tienen más opciones de control
- **Solución**: Considera mover el repo a una GitHub Organization

**Razón 3: No es necesaria**
- Si **NO** marcas ninguna opción de "allow bypassing"
- Las reglas automáticamente aplican a los colaboradores
- Los administradores PUEDEN saltarlas, pero deben hacerlo conscientemente

### ✅ Configuración Mínima Efectiva (sin esa opción):

Aunque no tengas "Include administrators", con esto ya proteges el 90%:

```
✅ Require a pull request before merging
   ✅ Require approvals: 2 (para main) o 1 (para develop)
   ✅ Dismiss stale pull request approvals
✅ Require conversation resolution before merging
❌ Allow force pushes: DESMARCADO
❌ Allow deletions: DESMARCADO
```

**Resultado:**
- ✅ Colaboradores NO pueden hacer push directo
- ✅ Se requieren Pull Requests y aprobaciones
- ⚠️ Admins/Owners PUEDEN saltarse (pero deben hacerlo intencionalmente)
- ✅ Es suficiente para trabajo en equipo

### 💡 Tip Pro: Compromiso del Equipo

Si no puedes forzar técnicamente a los admins:
1. **Establece reglas del equipo**: Nadie hace push directo, ni admins
2. **Documenta el proceso**: Como en estas guías
3. **Revisar Pull Requests**: Todos sin excepción
4. **Monitorear el historial**: `git log` muestra quién hace qué

---

## �📸 Referencias Visuales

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

### "No encuentro 'Include administrators' o 'Do not allow bypassing'"
→ **Posibles razones:**
1. **Versión de GitHub**: Esta opción ha cambiado de nombre/ubicación
2. **Permisos**: Solo el Owner puede ver/modificar esta opción
3. **Ubicación**: Está al FINAL de todas las opciones, haz scroll hacia abajo
4. **Alternativa**: Si no aparece, las reglas igual aplicarán a colaboradores (no a admins)

### "Las reglas no aplican a mí (soy admin)"
→ Si eres Owner/Admin y NO marcaste "Do not allow bypassing":
- Como admin, PUEDES saltarte las reglas (pero no deberías)
- Los demás miembros SÍ están protegidos
- Considera transferir la propiedad a una cuenta de organización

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
✅ Do not allow bypassing (si está disponible)
❌ Allow force pushes: NO
```

### Para `develop` (Integración):
```
✅ Require pull request: 1 approval
✅ Require conversation resolution
✅ Do not allow bypassing (si está disponible)
```

### Para `feature/*` (Funcionalidades):
```
✅ Require pull request: 1 approval
```

---

## 🎓 Consejos Adicionales

1. **Si no ves "Do not allow bypassing"**: Las reglas igual protegerán a los colaboradores
2. **Como admin, respeta las reglas**: Aunque puedas saltarlas, usa Pull Requests
3. **Requerir resolución de comentarios** evita que se ignoren sugerencias
4. **2 aprobaciones para main** asegura calidad en producción
5. **1 aprobación para develop** mantiene agilidad sin sacrificar revisión
6. **Proteger feature/*** evita pushes directos accidentales
7. **Considera crear una GitHub Organization**: Permite mejor control de permisos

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
- [ ] Marcar "Require conversation resolution" en ambas
- [ ] Marcar "Do not allow bypassing" si está disponible
- [ ] Desmarcar "Allow force pushes" (dejar en NO)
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
5. Marca **"Require conversation resolution"**
6. Desmarca **"Allow force pushes"** (NO permitir)
7. Al final: marca **"Do not allow bypassing"** (si aparece)
8. Click **"Create"**
9. Repite para **`develop`** con **1 approval**

¡Listo! 🔒 Tus ramas están protegidas.

---

**Última actualización:** 6 de noviembre de 2025
