# 📱 Guía Rápida - Resoluciones HP Soportadas

## 🎯 Referencia Rápida de Breakpoints

### Resoluciones y Rangos Media Query

```
1280x800/853        → @media (min-width: 1024px) and (max-width: 1280px)
1366x768            → @media (min-width: 1281px) and (max-width: 1440px)
1440x900            → @media (min-width: 1441px) and (max-width: 1599px)
1600x900/1920x1080  → @media (min-width: 1600px) and (max-width: 1919px)
1920x1080           → @media (min-width: 1920px) and (max-width: 2559px)
2560x1440           → @media (min-width: 2560px) and (max-width: 3839px)
3840x2160           → @media (min-width: 3840px)
```


## 🖥️ Modelos HP por Resolución

| Resolución | Tamaño | Modelos HP |
|-----------|--------|-----------|
| 1280x800 | 13.3" | Pavilion 13, Stream 13 |
| 1366x768 | 13.3"-14" | Pavilion 14, ProBook 430 |
| 1440x900 | 14" | Pavilion 14 Ryzen, Envy 14 |
| 1600x900 | 15.6" | Pavilion 15 |
| 1920x1080 | 15.6"-17" | Pavilion 15/16, Envy 15, ZBook 15 |
| 2560x1440 | Monitor ext. | HP E27 G4, Z27 |
| 3840x2160 | Monitor ext. | HP Z43 G3 |

## 💡 Tamaños de Elementos por Resolución

```
CARRUSEL 3D:
1024px → 200px | 1281px → 220px | 1441px → 230px | 1600px → 245px | 1920px → 270px | 2560px → 290px | 3840px → 310px

BOTONES UP/DOWN:
1024px → 75px | 1281px → 85px | 1441px → 90px | 1600px → 100px | 1920px → 110px | 2560px → 120px | 3840px → 135px

ASCENSOR LEFT:
1024px → 15px | 1281px → 20px | 1441px → 25px | 1600px → 32px | 1920px → 40px | 2560px → 50px | 3840px → 70px
```

## 📂 Archivos Donde Editar

- **Carrusel (PlazaGrid):** `src/features/home/view/components/PlazaGrid/PlazaGrid.css`
- **Ascensor y Botones:** `src/features/home/view/pages/HomePage.css`
- **Markup/Clases:** `src/features/home/view/pages/HomePage.jsx`

## 🔍 Cómo Verificar tu Resolución

**Windows:**
```
Dch clic Escritorio → Configuración de pantalla → Ver configuración avanzada de pantalla
O: Win+I → Sistema → Pantalla → Ver la altura y anchura de pantalla nativa
```

**DevTools Chrome:**
```
F12 → Ctrl+Shift+M → Ver resolución en esquina superior derecha
```

## ✅ Testing Checklist

- [ ] Laptop 1280x800 - Carrusel 200px
- [ ] Laptop 1366x768 - Carrusel 220px  
- [ ] Laptop 1440x900 - Carrusel 230px
- [ ] Laptop 1600x900 - Carrusel 245px
- [ ] Laptop 1920x1080 - Carrusel 270px
- [ ] Monitor 2K - Carrusel 290px
- [ ] Monitor 4K - Carrusel 310px

## 🚀 Deploy Check

Después de cambios:
```bash
npm run lint      # Verificar errores
npm run test      # Ejecutar pruebas
npm run build     # Construir para producción
```

## 📞 Soporte

Si algo no se ve bien:
1. Verifica tu resolución exacta
2. Abre DevTools (F12)
3. Busca el media query que se aplica
4. Compara con la tabla de tamaños
5. Ajusta si es necesario en HomePage.css y PlazaGrid.css
