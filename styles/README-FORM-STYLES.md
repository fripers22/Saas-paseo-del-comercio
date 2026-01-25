# Estilos Globales de Formularios

Este archivo contiene los estilos estandarizados para todos los formularios del sistema, basados en el diseño del modal de crear producto.

## 📋 Ubicación

`styles/form-styles-global.css`

## 🎯 Objetivo

Centralizar los estilos de formularios para:
- Mantener un diseño consistente en todo el sistema
- Facilitar cambios globales desde un único punto
- Reducir duplicación de código CSS
- Mejorar mantenibilidad

## 🚀 Uso

### 1. Importar los estilos

En tu archivo CSS module:

```css
@import '../../../styles/form-styles-global.css';
```

O en tu componente JSX si usas CSS-in-JS:

```jsx
import '../../../styles/form-styles-global.css';
```

### 2. Usar las clases globales

#### Contenedor de formulario

```jsx
<form className="global-form-container">
  {/* campos */}
</form>
```

#### Grupo de campo (input, label, ayuda)

```jsx
<div className="global-form-group">
  <label htmlFor="nombre" className="global-form-label">
    Nombre <span className="global-form-required">*</span>
  </label>
  <input
    type="text"
    id="nombre"
    className="global-form-input"
    placeholder="Ingresa un nombre"
  />
  <small className="global-form-help-text">
    Texto de ayuda aquí
  </small>
</div>
```

#### Input con error

```jsx
<input
  type="text"
  className={`global-form-input ${errors.field ? 'global-form-input-error' : ''}`}
/>
{errors.field && (
  <span className="global-form-error-text">{errors.field}</span>
)}
```

#### Textarea

```jsx
<textarea
  className="global-form-textarea"
  rows={4}
/>
```

#### Select

```jsx
<select className="global-form-select">
  <option value="">Selecciona una opción</option>
  <option value="1">Opción 1</option>
</select>
```

#### Contador de caracteres

```jsx
<span className="global-form-char-count">
  {value.length}/100
</span>
```

#### Upload de archivos

```jsx
<div className="global-form-upload-area">
  <input
    type="file"
    id="file-upload"
    className="global-form-upload-input"
  />
  <label htmlFor="file-upload" className="global-form-upload-label">
    <div className="global-form-upload-icon">📷</div>
    <div className="global-form-upload-text">
      <strong>Clic para subir</strong> o arrastra y suelta
    </div>
    <div className="global-form-upload-hint">
      JPG, PNG o WEBP (máx. 5MB)
    </div>
  </label>
</div>
```

#### Preview de imagen

```jsx
<div className="global-form-preview">
  <img src={preview} alt="Preview" className="global-form-preview-image" />
  <button
    type="button"
    onClick={handleRemove}
    className="global-form-preview-remove"
  >
    ✕ Eliminar
  </button>
</div>
```

#### Footer con botones

```jsx
<div className="global-form-footer">
  <button type="button" className="global-form-btn-secondary">
    Cancelar
  </button>
  <button type="submit" className="global-form-btn-primary">
    Guardar
  </button>
</div>
```

#### Grid de dos columnas

```jsx
<div className="global-form-row">
  <div className="global-form-group">
    {/* Campo 1 */}
  </div>
  <div className="global-form-group">
    {/* Campo 2 */}
  </div>
</div>
```

## 🎨 Clases disponibles

### Contenedores
- `global-form-container` - Contenedor principal del formulario
- `global-form-section` - Sección del formulario
- `global-form-group` - Grupo de campo (label + input + ayuda)
- `global-form-row` - Grid de 2 columnas (responsive)

### Labels y títulos
- `global-form-label` - Label del campo
- `global-form-required` - Asterisco de campo requerido
- `global-form-section-title` - Título de sección

### Inputs y controles
- `global-form-input` - Input de texto
- `global-form-textarea` - Textarea
- `global-form-select` - Select dropdown
- `global-form-input-error` - Input con error
- `global-form-textarea-error` - Textarea con error
- `global-form-select-error` - Select con error

### Mensajes y ayuda
- `global-form-help-text` - Texto de ayuda
- `global-form-error-text` - Mensaje de error
- `global-form-char-count` - Contador de caracteres

### Upload de archivos
- `global-form-upload-area` - Área de drop para archivos
- `global-form-upload-input` - Input file (oculto)
- `global-form-upload-label` - Label clickeable
- `global-form-upload-icon` - Ícono del upload
- `global-form-upload-text` - Texto principal
- `global-form-upload-hint` - Texto de ayuda

### Preview de imágenes
- `global-form-preview` - Contenedor del preview
- `global-form-preview-image` - Imagen del preview
- `global-form-preview-remove` - Botón para eliminar

### Botones
- `global-form-btn-primary` - Botón primario
- `global-form-btn-secondary` - Botón secundario
- `global-form-footer` - Contenedor de botones

### Utilidades
- `global-form-disabled` - Deshabilita elemento
- `global-form-hidden` - Oculta elemento
- `global-form-text-right` - Alinea texto a derecha
- `global-form-text-center` - Centra texto

## 🌙 Tema oscuro

Todos los estilos incluyen soporte automático para tema oscuro usando `[data-theme="dark"]`.

## 📱 Responsive

Los estilos son completamente responsive:
- Breakpoint mobile: 768px
- Grid de 2 columnas se convierte en 1 columna
- Botones se apilan verticalmente
- Font-size aumenta en móvil para evitar zoom en iOS

## 📝 Ejemplo completo

```jsx
import React, { useState } from 'react';
import '../../../styles/form-styles-global.css';

function MyFormModal() {
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});

  return (
    <form className="global-form-container">
      <div className="global-form-group">
        <label htmlFor="name" className="global-form-label">
          Nombre <span className="global-form-required">*</span>
        </label>
        <input
          type="text"
          id="name"
          className={`global-form-input ${errors.name ? 'global-form-input-error' : ''}`}
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
        />
        {errors.name && (
          <span className="global-form-error-text">{errors.name}</span>
        )}
        <span className="global-form-char-count">{formData.name.length}/100</span>
      </div>

      <div className="global-form-group">
        <label htmlFor="description" className="global-form-label">
          Descripción
        </label>
        <textarea
          id="description"
          className="global-form-textarea"
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows={4}
        />
        <small className="global-form-help-text">
          Describe brevemente tu elemento
        </small>
      </div>

      <div className="global-form-footer">
        <button type="button" className="global-form-btn-secondary">
          Cancelar
        </button>
        <button type="submit" className="global-form-btn-primary">
          Guardar
        </button>
      </div>
    </form>
  );
}
```

## ✅ Componentes que ya usan estos estilos

- ✅ Modal de crear organización (`CreateOrganizationModal.jsx`)
- 🔄 Modal de crear producto (usa estilos propios similares)
- ⏳ Otros modales pendientes de migración

## 🔧 Personalización

Si necesitas personalizar colores o estilos específicos para tu componente:

1. **Opción A**: Sobrescribir estilos localmente en tu CSS module
```css
.my-modal .global-form-input {
  border-color: #custom-color;
}
```

2. **Opción B**: Crear variantes en `form-styles-global.css` si el cambio debe ser global

## 🚨 Importante

- **NO modifiques** `form-styles-global.css` a menos que quieras afectar TODOS los formularios
- Si necesitas cambios específicos, usa estilos locales en tu componente
- Mantén la consistencia usando estas clases en lugar de crear nuevas

## 📚 Referencias

- Diseño basado en: `src/store/view/components/CreateProductModal.css`
- Primer componente migrado: `src/features/dashboard/view/components/CreateOrganizationModal.jsx`
