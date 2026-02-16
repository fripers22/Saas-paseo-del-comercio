# Servicio de Estadísticas Centralizado

## 📊 Descripción

Este módulo contiene **toda la lógica de estadísticas** de la aplicación centralizada en un solo lugar. Cualquier componente que necesite estadísticas debe importar funciones de este servicio.

## 📁 Estructura

```
src/shared/data/estadisticas/
├── estadisticasService.js    # Servicio principal con todas las funciones
└── README.md                 # Esta documentación
```

## 🎯 Funciones Disponibles

### Funciones Principales (APIs)

| Función | Descripción | Parámetros | Retorno |
|---------|-------------|------------|---------|
| `getKPIsPrincipales()` | KPIs principales de una tienda | `tiendaId, periodo, fechas?` | `Array<KPI>` |
| `getEstadisticasPorRango()` | Datos históricos por rango de fechas | `tiendaId, opciones` | `Array<Estadistica>` |
| `getProductosMasVistos()` | Top productos por visualizaciones | `tiendaId, opciones` | `Array<Producto>` |
| `getProductosMasContactados()` | Top productos por contactos WhatsApp | `tiendaId, opciones` | `Array<Producto>` |
| `getProductosMasCompartidos()` | Top productos por compartidos | `tiendaId, opciones` | `Array<Producto>` |
| `getComparativaPeriodos()` | Comparar período actual vs anterior | `tiendaId, periodo` | `Object` |

### Funciones Auxiliares

| Función | Descripción | Uso |
|---------|-------------|-----|
| `parsearPeriodo()` | Convierte período string a fechas | Exportada |
| `calcularTasaConversion()` | Calcula % de conversión | Exportada |
| `calcularCrecimiento()` | Calcula % de crecimiento | Exportada |
| `formatearNumeroGrande()` | Formatea números grandes (1.2K, 5M) | Exportada |

## 🔌 Uso en Componentes

### Ejemplo: Obtener KPIs

```javascript
import { getKPIsPrincipales } from '@/shared/data/estadisticas/estadisticasService';

const cargarKPIs = async () => {
  const kpis = await getKPIsPrincipales(tiendaId, '30d');
  // kpis = [
  //   { id: 'visualizaciones', titulo: 'Visualizaciones', valor: 1234, icono: '👁️', crecimiento: 15 },
  //   { id: 'contactos', titulo: 'Contactos WhatsApp', valor: 567, icono: '💬', crecimiento: 8 },
  //   ...
  // ]
};
```

### Ejemplo: Datos Históricos

```javascript
import { getEstadisticasPorRango } from '@/shared/data/estadisticas/estadisticasService';

const cargarHistorico = async () => {
  const datos = await getEstadisticasPorRango(tiendaId, {
    inicio: '2026-01-01',
    fin: '2026-01-31'
  });
  // datos = [
  //   { fecha: '2026-01-01', visualizaciones: 45, clicks_whatsapp: 12, compartidos: 3 },
  //   { fecha: '2026-01-02', visualizaciones: 52, clicks_whatsapp: 15, compartidos: 5 },
  //   ...
  // ]
};
```

### Ejemplo: Productos Top

```javascript
import { 
  getProductosMasVistos,
  getProductosMasContactados,
  getProductosMasCompartidos 
} from '@/shared/data/estadisticas/estadisticasService';

const cargarTopProductos = async () => {
  const [masVistos, masContactados, masCompartidos] = await Promise.all([
    getProductosMasVistos(tiendaId, { limit: 5 }),
    getProductosMasContactados(tiendaId, { limit: 5 }),
    getProductosMasCompartidos(tiendaId, { limit: 5 })
  ]);
};
```

## 🚫 Métricas Prohibidas

Este servicio **SOLO** maneja métricas de conexión. NO incluye:

- ❌ Ventas / Ingresos
- ❌ Carrito de compras
- ❌ Transacciones
- ❌ Métodos de pago
- ❌ Satisfacción del cliente
- ❌ Clientes recurrentes

**Razón**: Esta es una plataforma de conexión (marketplace de contacto), NO una plataforma de e-commerce con pagos.

## ✅ Métricas Permitidas

- ✅ Visualizaciones de productos
- ✅ Clicks en botón de WhatsApp
- ✅ Productos compartidos
- ✅ Tasa de contacto (conversión visualización → contacto)
- ✅ Productos activos/inactivos
- ✅ Visitas a la tienda

## 📡 APIs Backend Conectadas

Este servicio consume las siguientes APIs:

- `GET /api/estadisticas/kpis` - KPIs principales
- `GET /api/estadisticas/historico` - Datos históricos
- `GET /api/estadisticas/productos/top` - Productos destacados
- `GET /api/estadisticas/tienda` - Resumen de tienda *(pendiente)*

## 🔧 Mantenimiento

### Agregar Nueva Métrica

1. Verificar que la métrica esté permitida (ver sección "Métricas Prohibidas")
2. Agregar columna a tabla `producto` o `tienda` en Supabase
3. Crear función en este servicio
4. Exportar función en el objeto `default` al final del archivo
5. Documentar en este README

### Modificar Métrica Existente

1. Buscar la función en `estadisticasService.js`
2. Actualizar lógica
3. Actualizar tests si existen
4. Actualizar documentación

## 📦 Dependencias

- `@supabase/supabase-js` (no directo, se usa a través de APIs)
- Next.js `fetch` API

## 🧪 Testing

Los tests están ubicados en:
```
__tests__/services.test.js
```

Ejecutar tests:
```bash
npm test
```

## 👥 Componentes que Usan Este Servicio

- `src/features/dashboard/view/components/StatsSectionNew.jsx` - Dashboard principal de estadísticas
- *(Agregar más componentes aquí conforme se integren)*

## 📝 Notas de Implementación

- Todas las fechas usan formato ISO: `YYYY-MM-DD`
- Los períodos predefinidos son: `'24h'`, `'7d'`, `'30d'`, `'90d'`, `'1y'`, `'custom'`
- El servicio maneja errores internamente y retorna arrays/objetos vacíos en caso de fallo
- Se usa cache en localStorage para reducir llamadas a la API *(pendiente de implementar)*

## 🔒 Política de Centralización

**REGLA IMPORTANTE**: Toda lógica de estadísticas DEBE estar en este módulo.

❌ **NO PERMITIDO**:
- Lógica de estadísticas dispersa en componentes
- Llamadas directas a APIs desde componentes
- Cálculos de métricas en múltiples lugares

✅ **PERMITIDO**:
- Importar funciones de este servicio
- Formatear datos para visualización en componentes
- Cachear resultados en estado local del componente

---

**Última actualización**: 25 de enero de 2026
**Mantenedor**: Equipo de Desarrollo Comercio en Santander
