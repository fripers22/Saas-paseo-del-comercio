# 🎨 Guía de Configuración Manual - Vista de Tiendas

## 📐 Elementos Configurables

### 1. 🟣 Círculo con Logo de la Tienda (Izquierda)

**Archivo:** [`src/features/store/view/pages/StorePage.css`](src/features/store/view/pages/StorePage.css "src/features/store/view/pages/StorePage.css")  
**Buscar:** `.store-logo-circle`

```css
.store-logo-circle {
  /* 📍 POSICIÓN */
  top: 50px;   /* ⬆️⬇️ Mover verticalmente */
  left: 50px;  /* ⬅️➡️ Mover horizontalmente */
  
  /* 📏 TAMAÑO */
  width: 120px;   /* Ancho */
  height: 120px;  /* Alto */
  
  /* 🎨 BORDE */
  border: 5px solid #c9a227;  /* Grosor y color del borde */
}
```

**Ejemplos de ajustes:**
- Más arriba: `top: 20px;`
- Más abajo: `top: 100px;`
- Más a la derecha: `left: 100px;`
- Más grande: `width: 150px; height: 150px;`
- Más pequeño: `width: 80px; height: 80px;`

---

### 2. 📛 Banner del Nombre de la Tienda (Centro superior)

**Archivo:** [`src/features/store/view/pages/StorePage.css`](src/features/store/view/pages/StorePage.css "src/features/store/view/pages/StorePage.css")  
**Buscar:** `.store-name-banner-floating`

```css
.store-name-banner-floating {
  /* 📍 POSICIÓN VERTICAL */
  top: 20px;  /* ⬆️⬇️ Distancia desde arriba */
  
  /* 📍 POSICIÓN HORIZONTAL (OPCIÓN A: Centrado automático) */
  left: 50%;
  transform: translateX(-50%);
  
  /* 📍 POSICIÓN HORIZONTAL (OPCIÓN B: Manual) */
  /* Comenta las dos líneas de arriba y usa esta: */
  /* left: 300px; */ /* Posición exacta desde la izquierda */
  
  /* 📏 TAMAÑO */
  padding: 1.5rem 3rem;  /* Espacio interno (vertical horizontal) */
  min-width: 300px;      /* Ancho mínimo */
  
  /* 🎨 ESTILO */
  border: 3px solid #c9a227;  /* Grosor y color del borde */
  border-radius: 12px;        /* Redondez de esquinas */
}

.store-name-banner-floating h1 {
  /* 🔤 TEXTO */
  font-size: 2rem;        /* Tamaño de fuente */
  letter-spacing: 2px;    /* Espaciado entre letras */
}
```

**Ejemplos de ajustes:**

**Mover verticalmente:**
- Más arriba: `top: 10px;`
- Más abajo: `top: 40px;`

**Posicionamiento manual (no centrado):**
```css
/* Comentar estas líneas: */
/* left: 50%; */
/* transform: translateX(-50%); */

/* Agregar posición manual: */
left: 200px;  /* Desde la izquierda */
```

**Cambiar tamaño:**
- Más grande: `padding: 2rem 4rem; min-width: 400px;`
- Más pequeño: `padding: 1rem 2rem; min-width: 250px;`
- Fuente más grande: `font-size: 2.5rem;`
- Fuente más pequeña: `font-size: 1.5rem;`

---

### 3. 🖼️ Grilla de Vitrinas (Productos en la fachada)

**Archivo:** [`src/features/store/view/pages/StorePage.css`](src/features/store/view/pages/StorePage.css "src/features/store/view/pages/StorePage.css")  
**Buscar:** `.store-showcase-grid`

```css
.store-showcase-grid {
  /* 📍 POSICIÓN */
  bottom: 30px;  /* ⬆️⬇️ Distancia desde abajo */
  left: 50%;     /* Centrado horizontal (no cambiar) */
  
  /* 📏 TAMAÑO */
  width: calc(100% - 100px);  /* Ancho total (restar márgenes) */
  max-width: 1000px;          /* Ancho máximo */
  
  /* 📐 DISEÑO DE GRILLA */
  grid-template-columns: repeat(4, 1fr);  /* 4 columnas */
  gap: 15px;  /* Separación entre vitrinas */
  padding: 20px;  /* Espacio interno */
}
```

**Ejemplos de ajustes:**

**Altura:**
- Más arriba: `bottom: 60px;`
- Más abajo: `bottom: 20px;`

**Ancho:**
- Más ancha: `width: calc(100% - 50px); max-width: 1200px;`
- Más estrecha: `width: calc(100% - 150px); max-width: 800px;`

**Vitrinas más juntas o separadas:**
- Más separadas: `gap: 20px;`
- Más juntas: `gap: 10px;`

**Cambiar número de columnas:**
- 3 columnas: `grid-template-columns: repeat(3, 1fr);`
- 5 columnas: `grid-template-columns: repeat(5, 1fr);`
- 2 filas de 4: No cambiar, ya está en 2x4

---

### 4. 🖼️ Imagen de Fachada (Full Width)

**Archivo:** [`src/features/store/view/pages/StorePage.css`](src/features/store/view/pages/StorePage.css "src/features/store/view/pages/StorePage.css")  
**Buscar:** `.store-facade-section-full`

```css
.store-facade-section-full {
  /* 📏 ALTURA TOTAL DEL HEADER */
  height: 600px;  /* Altura de la sección completa */
}
```

**Ejemplos de ajustes:**
- Más alta: `height: 700px;`
- Más baja: `height: 500px;`

---

## 🔧 Workflow de Ajustes

### Paso 1: Abrir el archivo CSS
```powershell
code src/features/store/view/pages/StorePage.css
```

### Paso 2: Buscar la clase que quieres modificar
- Usa `Ctrl+F` (Windows) o `Cmd+F` (Mac)
- Busca: `.store-logo-circle` o `.store-name-banner-floating` o `.store-showcase-grid`

### Paso 3: Modificar los valores
- Cambia los números según lo que necesites
- Guarda el archivo (`Ctrl+S` o `Cmd+S`)

### Paso 4: Ver los cambios
```powershell
npm run dev
```
- Abre: `http://localhost:3000/tienda/1?category=technology`
- Recarga la página (`F5` o `Ctrl+R`)

### Paso 5: Iterar
- Si no quedó como quieres, vuelve al Paso 3
- Ajusta los valores poco a poco (de 10 en 10 píxeles)

---

## 📱 Responsive (Mobile)

Si también quieres ajustar cómo se ve en móvil, busca estas secciones:

```css
/* Tablets (768px o menos) */
@media (max-width: 768px) {
  .store-logo-circle {
    top: 30px;
    left: 20px;
    width: 80px;
    height: 80px;
  }
}

/* Móviles (480px o menos) */
@media (max-width: 480px) {
  .store-logo-circle {
    top: 20px;
    left: 15px;
    width: 60px;
    height: 60px;
  }
}
```

---

## 💡 Tips

1. **Haz ajustes pequeños:** Cambia de 10 en 10 píxeles para ver el efecto
2. **Guarda backup:** Antes de hacer cambios grandes, copia la clase original
3. **Usa Chrome DevTools:** Click derecho > Inspeccionar para ver cambios en tiempo real
4. **Mantén consistencia:** Si mueves el logo hacia abajo, quizás el banner también debe bajar

---

## 🎨 Valores por Defecto (para restaurar)

```css
/* Logo círculo */
.store-logo-circle {
  top: 50px;
  left: 50px;
  width: 120px;
  height: 120px;
  border: 5px solid #c9a227;
}

/* Banner nombre */
.store-name-banner-floating {
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1.5rem 3rem;
  min-width: 300px;
  border: 3px solid #c9a227;
}

/* Vitrinas */
.store-showcase-grid {
  bottom: 30px;
  width: calc(100% - 100px);
  max-width: 1000px;
  gap: 15px;
  padding: 20px;
}

/* Altura fachada */
.store-facade-section-full {
  height: 600px;
}
```

---

**Última actualización:** 15 de diciembre de 2025
