# 🏢 Datos Centralizados - Crear Organización

**Ubicación**: `src/shared/data/CrearOrganizacion/`

## 📋 Contenido

### `organizationFormData.js`
Archivo central con todas las configuraciones, validaciones y datos necesarios para el formulario de crear/editar organizaciones.

## 🗂️ Estructura de Datos

### 1. Estructura del Formulario

```javascript
import { initialOrganizationData } from '@/shared/data/CrearOrganizacion/organizationFormData';

// Datos iniciales vacíos
const formData = initialOrganizationData;
// {
//   nombre: '',
//   tipo: '',
//   email_anfitrion: '',
//   descripcion: '',
//   logo: null
// }
```

### 2. Tipos de Organización

```javascript
import { organizationTypes } from '@/shared/data/CrearOrganizacion/organizationFormData';

// Array de tipos disponibles
organizationTypes.map(type => (
  <option value={type.value}>{type.label}</option>
))
```

### 3. Configuración y Límites

```javascript
import { organizationConfig } from '@/shared/data/CrearOrganizacion/organizationFormData';

// Límites de caracteres
organizationConfig.maxLength.nombre // 100
organizationConfig.maxLength.tipo // 50
organizationConfig.maxLength.descripcion // 500

// Límites de logo
organizationConfig.logo.maxSizeMB // 5
organizationConfig.logo.minWidth // 100
organizationConfig.logo.maxWidth // 2000
organizationConfig.logo.allowedFormats // ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
```

### 4. Placeholders

```javascript
import { placeholders } from '@/shared/data/CrearOrganizacion/organizationFormData';

<input 
  placeholder={placeholders.nombre}
  // "ej: Mi Emprendimiento Tech"
/>
```

### 5. Labels y Títulos

```javascript
import { labels } from '@/shared/data/CrearOrganizacion/organizationFormData';

<label>{labels.fields.nombre} <span>{labels.required}</span></label>
<button>{labels.buttons.create}</button>
```

### 6. Mensajes de Validación

```javascript
import { validationMessages } from '@/shared/data/CrearOrganizacion/organizationFormData';

if (!nombre) {
  error = validationMessages.nombre.required;
}
if (nombre.length > max) {
  error = validationMessages.nombre.tooLong(max);
}
```

### 7. Funciones de Validación

```javascript
import { 
  validateNombre,
  validateTipo,
  validateDescripcion,
  validateEmail,
  validateLogoFile,
  validateOrganizationForm
} from '@/shared/data/CrearOrganizacion/organizationFormData';

// Validar campo individual
const result = validateNombre(formData.nombre);
if (!result.isValid) {
  setError(result.error);
}

// Validar logo (async)
const logoResult = await validateLogoFile(file);
if (logoResult.isValid) {
  setLogoPreview(logoResult.preview);
}

// Validar formulario completo
const validation = validateOrganizationForm(formData);
if (validation.isValid) {
  // Enviar formulario
} else {
  setErrors(validation.errors);
}
```

### 8. Mapeo a Base de Datos

```javascript
import { 
  mapFormDataToDatabase,
  mapDatabaseToFormData 
} from '@/shared/data/CrearOrganizacion/organizationFormData';

// Frontend -> Backend
const dbData = mapFormDataToDatabase(formData, userId);

// Backend -> Frontend
const formData = mapDatabaseToFormData(dbData);
```

## 📝 Uso en Componentes

### Ejemplo: CreateOrganizationModal

```javascript
import {
  initialOrganizationData,
  organizationConfig,
  placeholders,
  labels,
  validateOrganizationForm,
  mapFormDataToDatabase
} from '@/shared/data/CrearOrganizacion/organizationFormData';

const CreateOrganizationModal = () => {
  const [formData, setFormData] = useState(initialOrganizationData);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar
    const validation = validateOrganizationForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    // Mapear a formato BD
    const dbData = mapFormDataToDatabase(formData, userId);
    
    // Enviar a API
    createOrganization(dbData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        {labels.fields.nombre} <span>{labels.required}</span>
      </label>
      <input
        name="nombre"
        value={formData.nombre}
        onChange={handleChange}
        placeholder={placeholders.nombre}
        maxLength={organizationConfig.maxLength.nombre}
      />
      {errors.nombre && <span>{errors.nombre}</span>}
    </form>
  );
};
```

### Ejemplo: EditOrganizationModal

```javascript
import {
  organizationConfig,
  validateOrganizationForm,
  mapDatabaseToFormData,
  mapFormDataToDatabase
} from '@/shared/data/CrearOrganizacion/organizationFormData';

const EditOrganizationModal = ({ organization }) => {
  // Cargar datos existentes
  const [formData, setFormData] = useState(() => 
    mapDatabaseToFormData(organization)
  );

  const handleSubmit = async () => {
    const validation = validateOrganizationForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    const dbData = mapFormDataToDatabase(formData, userId);
    await updateOrganization(organization.id, dbData);
  };

  return (
    // ... formulario
  );
};
```

## 🎨 Utilidades Adicionales

### Contador de Caracteres

```javascript
import { getCharCount, organizationConfig } from '@/shared/data/CrearOrganizacion/organizationFormData';

<span className="char-count">
  {getCharCount(formData.nombre.length, organizationConfig.maxLength.nombre)}
  {/* "0/100" */}
</span>
```

### Detectar Cambios Sin Guardar

```javascript
import { hasUnsavedChanges } from '@/shared/data/CrearOrganizacion/organizationFormData';

const hasChanges = hasUnsavedChanges(originalData, currentData);
if (hasChanges) {
  // Mostrar advertencia al salir
}
```

### Resetear Formulario

```javascript
import { resetForm } from '@/shared/data/CrearOrganizacion/organizationFormData';

const handleClear = () => {
  setFormData(resetForm(userEmail));
};
```

## 🔄 Integración con Backend

Los datos están preparados para integrarse con las siguientes tablas de Supabase:

### Tabla: `organizacion`
- `nombre` → formData.nombre
- `tipo` → formData.tipo  
- `descripcion` → formData.descripcion
- `email_anfitrion` → formData.email_anfitrion
- `anfitrion_id` → userId (del usuario actual)

### Tabla: `imagen_organizacion`
- `url_imagen` → URL del logo subido
- `tipo_imagen` → 'logo'
- `alt_text` → `Logo de ${nombre}`
- `organizacion_id` → ID de la organización creada

## ✅ Beneficios de la Centralización

1. **Única fuente de verdad** - Todos los límites y validaciones en un solo lugar
2. **Fácil mantenimiento** - Cambiar un límite actualiza todos los componentes
3. **Consistencia** - Mismo comportamiento en crear/editar/visualizar
4. **Reutilización** - Funciones de validación compartidas
5. **Documentación** - Estructura clara y bien documentada
6. **Escalabilidad** - Fácil agregar nuevos campos o validaciones
7. **Testing** - Validaciones aisladas y testeables

## 📦 Exportaciones Disponibles

```javascript
// Datos iniciales
export { initialOrganizationData, exampleOrganizationData };

// Configuración
export { organizationTypes, organizationConfig };

// Textos
export { placeholders, helpTexts, validationMessages, labels, icons };

// Validaciones
export { 
  validateNombre,
  validateTipo,
  validateDescripcion,
  validateEmail,
  validateLogoFile,
  validateOrganizationForm
};

// Mapeo
export { mapFormDataToDatabase, mapDatabaseToFormData };

// Utilidades
export { getCharCount, hasUnsavedChanges, resetForm };
```

## 🚀 Próximos Pasos

1. Refactorizar `CreateOrganizationModal.jsx` para usar estos datos centralizados
2. Refactorizar `EditOrganizationModal.jsx` para usar estos datos centralizados
3. Crear tests unitarios para las funciones de validación
4. Sincronizar límites con el backend (`validation.limits.js`)
