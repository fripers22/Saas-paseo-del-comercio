# Mejoras al Formulario de Creación de Tienda

## 📋 Resumen de Cambios

Se han implementado dos mejoras significativas en el **Paso 1: Crear Tienda** del proceso de onboarding:

### 1. ⏰ Selector de Horarios con Horas de Apertura y Cierre

**Antes:**
- Campo de texto simple donde el usuario escribía manualmente los horarios (ej: "Lun-Vie: 9:00-18:00")

**Después:**
- Dos selectores desplegables independientes:
  - **Hora de apertura**: Selector con opciones cada 30 minutos (00:00 - 23:30)
  - **Hora de cierre**: Selector con opciones cada 30 minutos (00:00 - 23:30)
- Preview automático del horario seleccionado
- El campo `horarios` se genera automáticamente en formato "HH:MM - HH:MM"

**Beneficios:**
- ✅ Validación automática del formato de hora
- ✅ Experiencia de usuario más intuitiva
- ✅ Previene errores de formato
- ✅ Interfaz visual clara y moderna

### 2. 🗺️ Mapa Interactivo para Selección de Ubicación

**Antes:**
- Solo un campo de texto para ingresar la dirección manualmente

**Después:**
- Campo de texto para dirección física (mantiene compatibilidad)
- **Botón para mostrar/ocultar mapa interactivo**
- Mini mapa con OpenStreetMap integrado
- Funcionalidad de selección de ubicación con un clic
- Captura automática de coordenadas (latitud y longitud)
- Centrado por defecto en Bucaramanga, Santander

**Beneficios:**
- ✅ Precisión en la ubicación de la tienda
- ✅ No requiere conocer las coordenadas GPS
- ✅ Interfaz intuitiva con retroalimentación visual
- ✅ Guarda latitud y longitud para funcionalidades futuras (mapas, entregas, etc.)

## 🔧 Cambios Técnicos Implementados

### Frontend

#### 1. Dependencias Agregadas
```bash
npm install leaflet react-leaflet @types/leaflet --legacy-peer-deps
```

#### 2. Archivos Modificados

**`frontend/src/components/CreateStoreForm.tsx`**
- Importación de bibliotecas de mapas (Leaflet, react-leaflet)
- Nuevo estado para controlar el mapa (`mapPosition`, `showMap`)
- Componente `LocationMarker` para manejar clics en el mapa
- Generador de opciones de horas (`generarOpcionesHoras`)
- useEffect para sincronizar hora_apertura + hora_cierre → horarios
- useEffect para sincronizar mapPosition → latitud + longitud
- Nueva sección de UI con mapa interactivo
- Selectores de hora con opciones cada 30 minutos

**`frontend/src/types/index.ts`**
- Actualización de la interfaz `TiendaFormData`:
  ```typescript
  hora_apertura?: string;
  hora_cierre?: string;
  latitud?: number;
  longitud?: number;
  ```

#### 3. Schema de Validación Actualizado
```typescript
const storeSchema = z.object({
  // ... campos existentes
  hora_apertura: z.string().optional(),
  hora_cierre: z.string().optional(),
  latitud: z.number().optional(),
  longitud: z.number().optional(),
  // ...
});
```

### Backend

#### 1. Archivos Modificados

**`backend/src/controllers/store_controller.py`**
- Actualización del procesamiento de horarios para aceptar `hora_apertura` y `hora_cierre`
- Conversión de strings de hora a objetos `time` de Python
- Manejo de errores en el parseo de horarios
- Los campos `latitud` y `longitud` ya estaban soportados, solo se mejoró la documentación

#### 2. Modelo de Base de Datos
El modelo `Tienda` ya incluía los campos necesarios:
- `horario_apertura` (Time, opcional)
- `horario_cierre` (Time, opcional)
- `latitud` (Float, opcional)
- `longitud` (Float, opcional)

✅ **No requiere migración de base de datos**

## 🎨 Capturas de la Nueva Interfaz

### Vista del Selector de Horarios
```
┌─────────────────────────────────────────┐
│  Horarios de atención (opcional)        │
├──────────────────┬──────────────────────┤
│ Hora de apertura │ Hora de cierre       │
│  ┌──────────┐    │  ┌──────────┐        │
│  │ 09:00 ▼  │    │  │ 18:00 ▼  │        │
│  └──────────┘    │  └──────────┘        │
│                                          │
│  ⏰ Horario: 09:00 - 18:00              │
└──────────────────────────────────────────┘
```

### Vista del Mapa Interactivo
```
┌──────────────────────────────────────────┐
│  Ubicación en el mapa (opcional)         │
│  ┌────────────────────────────────────┐  │
│  │  📍 Seleccionar ubicación en mapa │  │
│  └────────────────────────────────────┘  │
│                                           │
│  ┌────────────────────────────────────┐  │
│  │         [MAPA INTERACTIVO]         │  │
│  │                                    │  │
│  │            🏪 [Marcador]           │  │
│  │                                    │  │
│  └────────────────────────────────────┘  │
│  📍 Haz clic en el mapa para marcar     │
│     la ubicación de tu tienda            │
│  Coordenadas: 7.119300, -73.122700      │
└──────────────────────────────────────────┘
```

## 🚀 Funcionalidades Adicionales Habilitadas

Con estas mejoras, ahora el sistema puede:

1. **Mostrar horarios formateados** en las vistas públicas de tiendas
2. **Filtrar tiendas por horario de apertura** (futura funcionalidad)
3. **Calcular distancias** entre ubicación del usuario y tiendas
4. **Integrar mapas** en las vistas públicas mostrando ubicación exacta
5. **Optimizar entregas** usando las coordenadas GPS
6. **Búsqueda geográfica** de tiendas cercanas

## 📱 Compatibilidad

- ✅ Responsive: Funciona en móviles y tablets
- ✅ Touch-friendly: El mapa responde a gestos táctiles
- ✅ Retrocompatibilidad: Los campos son opcionales, no rompe datos existentes
- ✅ Degradación elegante: Si el usuario no usa el mapa, puede solo usar texto

## 🔄 Próximos Pasos Recomendados

1. **Geocodificación inversa**: Al hacer clic en el mapa, autocompletar el campo de dirección física
2. **Autocompletado de dirección**: Integrar Google Places o similar
3. **Vista de mapa en la página pública de la tienda**
4. **Búsqueda por proximidad**: "Tiendas cerca de mí"
5. **Validación de horarios**: Asegurar que hora_cierre > hora_apertura

## 🧪 Cómo Probar

1. Inicia la aplicación:
   ```bash
   docker-compose up
   ```

2. Regístrate como nuevo usuario

3. En el Paso 1 del onboarding (Crear Tienda):
   - Completa los campos básicos
   - Scroll hasta "Ubicación y Horarios"
   - Prueba los selectores de hora
   - Haz clic en "Seleccionar ubicación en el mapa"
   - Haz clic en el mapa para colocar el marcador
   - Observa las coordenadas capturadas

4. Envía el formulario y verifica que los datos se guarden correctamente

## 📝 Notas Técnicas

- **Leaflet**: Biblioteca de mapas de código abierto, ligera y gratuita
- **OpenStreetMap**: Proveedor de tiles gratuito (no requiere API key)
- **react-leaflet**: Wrapper de React para Leaflet
- **Coordenadas por defecto**: Bucaramanga (7.1193, -73.1227)
- **Opciones de hora**: Intervalo de 30 minutos para mayor precisión
- **Persistencia**: Los datos se guardan en PostgreSQL sin cambios de schema

---

**Implementado por:** GitHub Copilot
**Fecha:** 8 de noviembre de 2025
**Estado:** ✅ Completado y listo para pruebas
