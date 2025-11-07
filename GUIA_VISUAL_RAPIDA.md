# 🎯 Guía Visual Rápida - Trabajo en Equipo

## 📊 Diagrama Simplificado

```
TU RAMA          DEVELOP         MAIN
(trabajo)      (integración)  (producción)
   │                │             │
   │ git add .      │             │
   │ git commit     │             │
   │ git push       │             │
   ├───────────────►│             │
   │   Pull Request │             │
   │   1 aprobación │             │
   │      MERGE     │             │
   │                │             │
   │                │ Release PR  │
   │                ├────────────►│
   │                │ 2 aprob.    │
   │                │   MERGE     │
   │                │             │
   │                │         🚀 Deploy
```

---

## 🔄 Tu Día Típico en 5 Pasos

### 1️⃣ ACTUALIZAR (Inicio del día)
```bash
git checkout feature/tu-rama
git pull origin feature/tu-rama
git pull origin develop
```

### 2️⃣ TRABAJAR (Durante el día)
```bash
# Hacer cambios en el código
# Probar que funcione
```

### 3️⃣ GUARDAR (Cada 1-2 horas)
```bash
git add .
git commit -m "feat: lo que hiciste"
git push origin feature/tu-rama
```

### 4️⃣ INTEGRAR (Cuando termines funcionalidad)
```bash
# En GitHub:
# 1. Crear Pull Request
# 2. feature/tu-rama → develop
# 3. Esperar 1 aprobación
# 4. Merge
```

### 5️⃣ REPETIR
```bash
git pull origin develop
# Volver al paso 2
```

---

## 👥 Los 5 Desarrolladores al Mismo Tiempo

```
┌─────────────────────────────────────────────────┐
│           DEVELOP (Integración)                  │
│  Código que funciona y está probado             │
└───▲────────▲────────▲────────▲────────▲────────┘
    │        │        │        │        │
    PR       PR       PR       PR       PR
    │        │        │        │        │
┌───┴───┐┌──┴────┐┌──┴────┐┌──┴────┐┌──┴─────┐
│ Dev 1 ││ Dev 2 ││ Dev 3 ││ Dev 4 ││ Dev 5  │
│Backend││Frontend│Database│  Auth ││ Docker │
└───────┘└───────┘└───────┘└───────┘└────────┘
```

**Cada uno:**
- Trabaja en SU rama
- Hace commits y push cuando quiera
- Crea PR cuando termine algo
- Revisa PRs de otros
- Actualiza desde develop diariamente

---

## 🎯 Ejemplo Real: Agregar "Productos"

### 📅 Lunes

**Dev 3 (Database):**
```bash
git checkout feature/database
# Crear modelo Producto
git commit -m "feat: modelo Producto"
git push
# Crear PR → develop
# ✅ Merge (1 aprobación)
```

### 📅 Martes

**Dev 1 (Backend):**
```bash
git checkout feature/backend-api
git pull origin develop  # Obtiene el modelo
# Crear API de productos
git commit -m "feat: API productos"
git push
# Crear PR → develop
# ✅ Merge
```

### 📅 Miércoles

**Dev 2 (Frontend):**
```bash
git checkout feature/frontend-ui
git pull origin develop  # Obtiene API y modelo
# Crear componente ListaProductos
git commit -m "feat: componente productos"
git push
# Crear PR → develop
# ✅ Merge
```

**Dev 4 (Auth):**
```bash
git checkout feature/authentication
git pull origin develop
# Agregar permisos a productos
git commit -m "feat: permisos productos"
git push
# PR → develop
```

### 📅 Jueves

**Dev 5 (Docker):**
```bash
git checkout feature/docker-deployment
git pull origin develop
# Todo integrado, verificar que Docker funcione
docker-compose up --build
# ✅ Todo funciona
```

### 📅 Viernes

**Todo el equipo:**
```bash
# Probar develop completo
# Si todo funciona: Release a main
# 🚀 Deploy a producción
```

---

## ✅ Checklist Visual Diario

```
INICIO DEL DÍA:
☐ git pull origin feature/mi-rama
☐ git pull origin develop
☐ Resolver conflictos (si hay)

DURANTE EL DÍA:
☐ Trabajar en código
☐ Probar localmente
☐ git commit cada 1-2 horas
☐ git push al menos 2 veces
☐ Revisar 1 PR de compañero

FIN DEL DÍA:
☐ git push (todo subido)
☐ Crear PR si terminé funcionalidad
☐ Actualizar estado en tablero
```

---

## 🚨 Emergencias Comunes

### "¡Tengo conflictos!"
```bash
# Abrir archivo con conflicto
# Buscar: <<<<<<< HEAD
# Decidir qué código mantener
# Guardar archivo
git add archivo.py
git commit -m "merge: resolver conflicto"
git push
```

### "¡Rompí algo!"
```bash
# Deshacer último commit (pero mantener cambios)
git reset --soft HEAD~1

# O deshacer todo (⚠️ CUIDADO, pierdes cambios)
git reset --hard HEAD~1
```

### "¡Necesito código de otro desarrollador YA!"
```bash
git pull origin feature/otra-rama
# O espera a que haga merge a develop
git pull origin develop
```

---

## 🎉 Cuando Algo Va a Producción

```
1. Desarrollador termina funcionalidad
   ↓
2. PR a develop (1 aprobación)
   ↓
3. Merge a develop
   ↓
4. Otros devs actualizan desde develop
   ↓
5. Se acumulan funcionalidades en develop
   ↓
6. Al final del sprint: PR develop → main
   ↓
7. Todo el equipo revisa (2 aprobaciones)
   ↓
8. Merge a main
   ↓
9. GitHub Actions hace deploy automático
   ↓
10. 🎉 ¡En producción!
```

---

## 💡 Tips de Supervivencia

1. **Actualiza SIEMPRE antes de empezar**
   ```bash
   git pull origin develop
   ```

2. **Commits pequeños y frecuentes**
   - ✅ "feat: agregar botón de login"
   - ❌ "cambios del día" (después de 8 horas)

3. **Prueba antes de subir**
   - Si tu código no funciona, NO hagas PR

4. **Comunica con el equipo**
   - "Acabo de mergear X a develop"
   - "Necesito el modelo de Y"

5. **Revisa PRs rápido**
   - No dejes esperando a tus compañeros

6. **Resuelve conflictos rápido**
   - Cuanto más esperes, más conflictos tendrás

---

## 🔗 Enlaces Rápidos

- **Repositorio:** https://github.com/AlexisJaimes25/Comercio_En_Santander
- **Pull Requests:** https://github.com/AlexisJaimes25/Comercio_En_Santander/pulls
- **Issues:** https://github.com/AlexisJaimes25/Comercio_En_Santander/issues
- **Actions (CI/CD):** https://github.com/AlexisJaimes25/Comercio_En_Santander/actions

---

## 📱 Comandos en tu Teléfono

Guarda estos comandos en una nota:

```bash
# Inicio del día
git checkout feature/mi-rama
git pull origin feature/mi-rama
git pull origin develop

# Guardar trabajo
git add .
git commit -m "feat: descripción"
git push origin feature/mi-rama

# Ver estado
git status
git branch
```

---

¡Listo para trabajar en equipo! 🚀
