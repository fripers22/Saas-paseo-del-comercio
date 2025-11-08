# 📱 Utilidades de WhatsApp

Este archivo contiene utilidades para trabajar con números de WhatsApp y generar enlaces automáticos.

## 📦 Funciones Disponibles

Ubicación: `frontend/src/utils/formatters.ts`

### 1. `limpiarNumeroWhatsApp(numero: string): string`

Limpia un número de teléfono eliminando todos los caracteres que no sean dígitos.

**Ejemplo:**
```typescript
import { limpiarNumeroWhatsApp } from '../utils/formatters';

limpiarNumeroWhatsApp("+57 300 123 4567")  // "573001234567"
limpiarNumeroWhatsApp("(57) 300-123-4567") // "573001234567"
limpiarNumeroWhatsApp("57 300 123 4567")   // "573001234567"
```

---

### 2. `validarNumeroWhatsApp(numero: string): boolean`

Valida si un número de WhatsApp es válido (debe tener entre 10 y 15 dígitos).

**Ejemplo:**
```typescript
import { validarNumeroWhatsApp } from '../utils/formatters';

validarNumeroWhatsApp("+57 300 123 4567")  // true
validarNumeroWhatsApp("573001234567")      // true
validarNumeroWhatsApp("123")               // false (muy corto)
validarNumeroWhatsApp("")                  // false
```

---

### 3. `generarEnlaceWhatsApp(numero: string, mensaje?: string): string`

Genera un enlace de WhatsApp Web a partir de un número de teléfono.

**Ejemplo:**
```typescript
import { generarEnlaceWhatsApp } from '../utils/formatters';

// Sin mensaje
generarEnlaceWhatsApp("+57 300 123 4567")
// "https://wa.me/573001234567"

// Con mensaje predefinido
generarEnlaceWhatsApp("+57 300 123 4567", "Hola, me interesa tu producto")
// "https://wa.me/573001234567?text=Hola,%20me%20interesa%20tu%20producto"
```

---

### 4. `formatearNumeroWhatsApp(numero: string): string`

Formatea un número para mostrar de forma legible.

**Ejemplo:**
```typescript
import { formatearNumeroWhatsApp } from '../utils/formatters';

formatearNumeroWhatsApp("573001234567")    // "+57 300-123-4567"
formatearNumeroWhatsApp("+57 300 123 4567") // "+57 300-123-4567"
```

---

## 🎯 Casos de Uso

### Botón de Compra con WhatsApp

```tsx
import { generarEnlaceWhatsApp } from '../utils/formatters';

function BotonComprarWhatsApp({ tienda, producto }) {
  const mensaje = `Hola, estoy interesado en el producto: ${producto.nombre}`;
  const enlace = generarEnlaceWhatsApp(tienda.whatsapp, mensaje);
  
  return (
    <a 
      href={enlace}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-primary"
    >
      💬 Comprar por WhatsApp
    </a>
  );
}
```

---

### Validación en Formulario

```tsx
import { validarNumeroWhatsApp, generarEnlaceWhatsApp } from '../utils/formatters';

function FormularioTienda() {
  const [whatsapp, setWhatsapp] = useState('');
  const [enlace, setEnlace] = useState('');
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value;
    setWhatsapp(valor);
    
    if (validarNumeroWhatsApp(valor)) {
      setEnlace(generarEnlaceWhatsApp(valor));
    } else {
      setEnlace('');
    }
  };
  
  return (
    <div>
      <input 
        type="tel"
        value={whatsapp}
        onChange={handleChange}
        placeholder="573001234567"
      />
      {enlace && (
        <p>✅ Enlace generado: <a href={enlace} target="_blank">{enlace}</a></p>
      )}
    </div>
  );
}
```

---

### Botón de Contacto en Tarjeta de Tienda

```tsx
import { generarEnlaceWhatsApp } from '../utils/formatters';

function TarjetaTienda({ tienda }) {
  const handleContactar = () => {
    const mensaje = `Hola ${tienda.nombre}, me gustaría obtener más información`;
    const enlace = generarEnlaceWhatsApp(tienda.whatsapp, mensaje);
    window.open(enlace, '_blank');
  };
  
  return (
    <div className="card">
      <h3>{tienda.nombre}</h3>
      <p>{tienda.descripcion}</p>
      <button onClick={handleContactar}>
        📱 Contactar por WhatsApp
      </button>
    </div>
  );
}
```

---

### Enlace Directo en Producto

```tsx
import { generarEnlaceWhatsApp } from '../utils/formatters';

function DetalleProducto({ producto, tienda }) {
  const mensajeCompra = `Hola, quiero comprar: ${producto.nombre}\nPrecio: ${producto.precio}`;
  const enlaceWhatsApp = generarEnlaceWhatsApp(tienda.whatsapp, mensajeCompra);
  
  return (
    <div>
      <h2>{producto.nombre}</h2>
      <p>{producto.descripcion}</p>
      <p className="price">${producto.precio}</p>
      
      <a 
        href={enlaceWhatsApp}
        className="btn-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg className="icon-whatsapp">...</svg>
        Comprar ahora por WhatsApp
      </a>
    </div>
  );
}
```

---

## ⚠️ Notas Importantes

1. **Formato del Número**: El número debe estar en formato internacional sin símbolos:
   - ✅ Correcto: `573001234567`
   - ❌ Incorrecto: `+57 300 123 4567`, `(57) 300-123-4567`

2. **Longitud**: Debe tener entre 10 y 15 dígitos

3. **Código de País**: 
   - **Formulario de tienda**: Se selecciona automáticamente desde un selector con banderas 🇨🇴
   - **Backend**: El sistema combina automáticamente el código de país con el número local
   - Por defecto: Colombia (+57)

4. **Enlaces Generados**: Los enlaces usan `wa.me` que funciona en:
   - WhatsApp Web (escritorio)
   - WhatsApp móvil (Android/iOS)
   - Abre automáticamente la aplicación si está instalada

---

## 🚀 Implementación Actual

Actualmente estas funciones están implementadas en:

- ✅ **CreateStoreForm.tsx**: 
  - Selector de código de país con banderas 🇨🇴 🇲🇽 🇦🇷 🇧🇷 etc.
  - Validación en tiempo real
  - Previsualización de enlace generado
  - Combinación automática de código de país + número local
- ✅ **formatters.ts**: Todas las utilidades disponibles

**Códigos de país disponibles:**
- 🇨🇴 Colombia (+57) - Por defecto
- 🇺🇸 Estados Unidos/Canadá (+1)
- 🇲🇽 México (+52)
- 🇦🇷 Argentina (+54)
- 🇧🇷 Brasil (+55)
- 🇨🇱 Chile (+56)
- 🇵🇪 Perú (+51)
- 🇻🇪 Venezuela (+58)
- 🇪🇨 Ecuador (+593)
- 🇵🇾 Paraguay (+595)
- 🇺🇾 Uruguay (+598)
- 🇧🇴 Bolivia (+591)
- 🇪🇸 España (+34)

**Próximas implementaciones sugeridas:**
- [ ] Botón "Comprar por WhatsApp" en tarjetas de productos
- [ ] Botón "Contactar" en vista pública de tiendas
- [ ] Mensaje predefinido personalizado por producto
- [ ] Analytics de clics en enlaces de WhatsApp
