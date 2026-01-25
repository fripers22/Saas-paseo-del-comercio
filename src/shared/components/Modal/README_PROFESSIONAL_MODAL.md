# ProfessionalModal - Documentación

Modal reutilizable con diseño profesional y consistente para toda la aplicación.

## Características

- ✅ Diseño profesional y limpio
- ✅ Soporte para modo claro/oscuro
- ✅ Múltiples tipos: error, warning, success, info, confirm
- ✅ Iconos contextuales automáticos
- ✅ Animaciones suaves
- ✅ Completamente reutilizable

## Uso Básico

```jsx
import { ProfessionalModal } from '@/shared/components/Modal';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <ProfessionalModal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Título del Modal"
      description="Descripción del contenido"
      type="info"
    />
  );
}
```

## Props

| Prop | Tipo | Descripción | Requerido |
|------|------|-------------|-----------|
| `isOpen` | boolean | Si el modal está visible | ✅ |
| `onClose` | function | Función para cerrar el modal | ✅ |
| `title` | string | Título del modal | ❌ |
| `description` | string | Descripción o mensaje principal | ❌ |
| `type` | string | Tipo: 'error', 'warning', 'success', 'info', 'confirm' | ❌ |
| `items` | array | Lista de items para mostrar | ❌ |
| `primaryButton` | object | Configuración del botón principal | ❌ |
| `secondaryButton` | object | Configuración del botón secundario | ❌ |
| `children` | ReactNode | Contenido personalizado adicional | ❌ |

## Configuración de Botones

### primaryButton / secondaryButton

```jsx
{
  label: 'Texto del botón',
  onClick: () => {},
  loading: false,
  loadingLabel: 'Procesando...',
  icon: IconComponent // De @tabler/icons-react
}
```

## Ejemplos de Uso

### Modal de Error

```jsx
<ProfessionalModal
  isOpen={showError}
  onClose={() => setShowError(false)}
  title="Error al procesar"
  description="No se pudo completar la operación"
  type="error"
  items={[
    'El nombre es requerido',
    'El precio debe ser mayor a $100',
    'Debes agregar al menos una imagen'
  ]}
/>
```

### Modal de Confirmación

```jsx
<ProfessionalModal
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  title="¿Eliminar producto?"
  description="Esta acción no se puede deshacer"
  type="confirm"
  items={[
    'Se eliminará el producto',
    'Se eliminarán todas las imágenes',
    'Se eliminarán las estadísticas'
  ]}
  primaryButton={{
    label: 'Sí, eliminar',
    onClick: handleDelete,
    icon: IconTrash,
    loading: isDeleting
  }}
  secondaryButton={{
    label: 'Cancelar',
    onClick: () => setShowConfirm(false)
  }}
/>
```

### Modal de Éxito

```jsx
<ProfessionalModal
  isOpen={showSuccess}
  onClose={() => setShowSuccess(false)}
  title="¡Producto creado!"
  description="El producto ha sido agregado exitosamente"
  type="success"
  primaryButton={{
    label: 'Ver producto',
    onClick: () => router.push('/producto/123')
  }}
  secondaryButton={{
    label: 'Crear otro',
    onClick: handleCreateAnother
  }}
/>
```

### Modal de Advertencia

```jsx
<ProfessionalModal
  isOpen={showWarning}
  onClose={() => setShowWarning(false)}
  title="Datos de ejemplo detectados"
  description="Debes reemplazar la información de ejemplo"
  type="warning"
  primaryButton={{
    label: 'Limpiar formulario',
    onClick: clearForm,
    icon: IconTrash
  }}
  secondaryButton={{
    label: 'Editar datos',
    onClick: () => setShowWarning(false)
  }}
/>
```

### Modal con Contenido Personalizado

```jsx
<ProfessionalModal
  isOpen={showCustom}
  onClose={() => setShowCustom(false)}
  title="Información adicional"
  description="Detalles importantes"
  type="info"
>
  <div style={{ padding: '16px', background: '#f3f4f6', borderRadius: '8px' }}>
    <p>Contenido personalizado aquí</p>
    <ul>
      <li>Item 1</li>
      <li>Item 2</li>
    </ul>
  </div>
</ProfessionalModal>
```

## Tipos de Modal

### error
- Color: Rojo (#ef4444)
- Icono: AlertTriangle
- Uso: Errores de procesamiento, validación fallida

### warning
- Color: Ámbar (#f59e0b)
- Icono: AlertTriangle
- Uso: Advertencias, acciones que requieren atención

### success
- Color: Verde (#10b981)
- Icono: CircleCheck
- Uso: Operaciones exitosas, confirmaciones

### info
- Color: Azul (#3b82f6)
- Icono: InfoCircle
- Uso: Información general, ayuda

### confirm
- Color: Rojo (#ef4444)
- Icono: AlertTriangle
- Uso: Confirmaciones de acciones destructivas

## Características Avanzadas

### Sin botones
Si no se proporcionan botones, se muestra un botón "Entendido" por defecto.

### Solo botón primario
```jsx
primaryButton={{
  label: 'Aceptar',
  onClick: handleAccept
}}
```

### Botón con loading
```jsx
primaryButton={{
  label: 'Guardar',
  onClick: handleSave,
  loading: isSaving,
  loadingLabel: 'Guardando...'
}}
```

## Estilo Global

El modal respeta automáticamente el tema de la aplicación (claro/oscuro) mediante el contexto `ThemeContext`.

## Migración desde modales antiguos

### Antes (Modal antiguo)
```jsx
<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="❌ Error"
  type="error"
>
  <div style={{ padding: '20px' }}>
    <ul>
      {errors.map(error => <li>{error}</li>)}
    </ul>
  </div>
</Modal>
```

### Después (ProfessionalModal)
```jsx
<ProfessionalModal
  isOpen={isOpen}
  onClose={onClose}
  title="Error al procesar"
  type="error"
  items={errors}
/>
```

## Notas

- Los modales se centran automáticamente en la pantalla
- El overlay con blur mejora la experiencia visual
- Las animaciones son suaves y no intrusivas
- El modal es responsive y funciona en dispositivos móviles
- Se puede cerrar haciendo clic en el overlay (configurable)
