import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { toast } from './ui/Toast';
import { Spinner } from './ui/Spinner';
import { ImageUploader } from './ui/ImageUploader';
import { useImageUpload } from '../hooks/useImageUpload';
import { formatearPrecioInput, limpiarPrecioFormateado } from '../utils/formatters';
import { onboardingCache } from '../utils/onboardingCache';
import { filesToBase64Array, base64ToFile } from '../utils/fileToBase64';
import type { ProductoFormData, CategoriaProducto } from '../types';

const productSchema = z.object({
  nombre: z.string().min(3, 'Mínimo 3 caracteres').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().min(10, 'Mínimo 10 caracteres').max(500, 'Máximo 500 caracteres'),
  precio: z.string().min(1, 'El precio es requerido'),
  categoria_producto: z.enum(['tecnologia', 'ropa', 'hogar', 'alimentacion', 'salud', 'deportes', 'electronica', 'muebles', 'juguetes', 'libros']),
  envio_gratis: z.boolean(),
  stock_disponible: z.boolean(),
  cantidad_disponible: z.number().min(0, 'No puede ser negativo').optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  onSuccess?: (productoId: number) => void;
  onCancel?: () => void;
}

const CATEGORIAS_PRODUCTO: { value: CategoriaProducto; label: string }[] = [
  { value: 'tecnologia', label: 'Tecnología' },
  { value: 'ropa', label: 'Ropa y accesorios' },
  { value: 'hogar', label: 'Hogar y decoración' },
  { value: 'alimentacion', label: 'Alimentación' },
  { value: 'salud', label: 'Salud y bienestar' },
  { value: 'deportes', label: 'Deportes' },
  { value: 'electronica', label: 'Electrónica' },
  { value: 'muebles', label: 'Muebles' },
  { value: 'juguetes', label: 'Juguetes' },
  { value: 'libros', label: 'Libros y papelería' },
];

export default function ProductForm({ onSuccess, onCancel }: ProductFormProps) {
  const [cargando, setCargando] = useState(false);
  const [precioDisplay, setPrecioDisplay] = useState('');
  const imageUpload = useImageUpload(5, 2);

  const { register, handleSubmit, formState: { errors }, watch, setValue, reset } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { envio_gratis: true, stock_disponible: true, cantidad_disponible: 0, precio: '' },
  });

  const stockDisponible = watch('stock_disponible');

  // Cargar datos del cach� al montar el componente
  useEffect(() => {
    const cachedProducto = onboardingCache.getProducto();
    
    if (cachedProducto && cachedProducto.data) {
      
      // Restaurar datos del formulario
      reset(cachedProducto.data as ProductFormValues);
      
      // Restaurar precio formateado en display
      if (cachedProducto.data.precio) {
        setPrecioDisplay(cachedProducto.data.precio);
      }
      
      // Restaurar im�genes si existen
      if (cachedProducto.imagenes && cachedProducto.imagenes.length > 0) {
        // Convertir base64 a Files y agregarlas al ImageUploader
        const restaurarImagenes = async () => {
          try {
            const files: File[] = [];
            for (let i = 0; i < cachedProducto.imagenes!.length; i++) {
              const base64 = cachedProducto.imagenes![i];
              const file = base64ToFile(base64, `producto_img${i + 1}.jpg`);
              files.push(file);
            }
            // Agregar las im�genes al hook de upload
            imageUpload.agregarImagenes(files);
          } catch (error) {
          }
        };
        restaurarImagenes();
      }
      
      toast.success('Datos del producto restaurados');
    } else {
    }
  }, [reset]);

  // Auto-guardar datos del formulario mientras el usuario llena los campos
  const formData = watch();
  useEffect(() => {
    // Debounce: guardar despu�s de 1 segundo de inactividad
    const timer = setTimeout(() => {
      if (formData.nombre || formData.descripcion || formData.precio) {
        const cachedProducto = onboardingCache.getProducto();
        const imagenesBase64 = cachedProducto?.imagenes || [];
        
        onboardingCache.saveProducto(formData as Partial<ProductoFormData>, imagenesBase64);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData]);

  // Guardar im�genes autom�ticamente cuando cambien
  useEffect(() => {
    const guardarImagenes = async () => {
      const archivos = imageUpload.obtenerArchivos();
      if (archivos.length > 0) {
        try {
          const imagenesBase64 = await filesToBase64Array(archivos);
          const cachedProducto = onboardingCache.getProducto();
          const productData = cachedProducto?.data || formData;
          
          onboardingCache.saveProducto(productData as Partial<ProductoFormData>, imagenesBase64);
        } catch (error) {
        }
      }
    };
    
    guardarImagenes();
  }, [imageUpload.imagenes, formData]);

  const handlePrecioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value;
    const formateado = formatearPrecioInput(valor);
    setPrecioDisplay(formateado);
    setValue('precio', formateado);
  };

  const onSubmit = async (data: ProductFormValues) => {
    if (!imageUpload.cumpleMinimo) {
      toast.error('Debes agregar al menos 2 imagenes del producto');
      return;
    }

    // Validar que precio no está vacío
    const precioNumerico = limpiarPrecioFormateado(data.precio);
    if (precioNumerico === 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    try {
      setCargando(true);
      
      const productData: Partial<ProductoFormData> = {
        nombre: data.nombre,
        descripcion: data.descripcion,
        precio: data.precio,
        categoria_producto: data.categoria_producto,
        envio_gratis: data.envio_gratis,
        stock_disponible: data.stock_disponible,
        cantidad_disponible: data.cantidad_disponible || 0,
      };
      
      // Convertir im�genes a base64 para guardar en cach�
      const archivos = imageUpload.obtenerArchivos();
      const imagenesBase64 = await filesToBase64Array(archivos);
      
      // Guardar en cach� (NO en BD todav�a)
      onboardingCache.saveProducto(productData, imagenesBase64);
      
      
      if (onSuccess) {
        // Ya no pasamos producto_id porque no se cre� en BD todav�a
        onSuccess(0); // Pasamos 0 como placeholder
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al guardar datos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="onboarding-form">
      <div className="form-section">
        <h3 className="form-section-title">Informaci�n del Producto</h3>
        <div className="form-group">
          <label className="form-label">Nombre del producto *</label>
          <input {...register('nombre')} className="form-input" placeholder="Ej: Camiseta deportiva" />
          {errors.nombre && <p className="form-error">{errors.nombre.message}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Descripci�n *</label>
          <textarea {...register('descripcion')} className="form-textarea" rows={3} placeholder="Describe el producto..." />
          {errors.descripcion && <p className="form-error">{errors.descripcion.message}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Categor�a *</label>
          <select {...register('categoria_producto')} className="form-select">
            <option value="">Selecciona una categor�a</option>
            {CATEGORIAS_PRODUCTO.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
          </select>
          {errors.categoria_producto && <p className="form-error">{errors.categoria_producto.message}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Precio *</label>
          <div className="price-input-wrapper">
            <span className="price-symbol">$</span>
            <input 
              type="text" 
              value={precioDisplay} 
              onChange={handlePrecioChange}
              className="form-input input-with-price-symbol" 
              placeholder="0" 
            />
          </div>
          {errors.precio && <p className="form-error">{errors.precio.message}</p>}
        </div>
      </div>
      <div className="form-section">
        <h3 className="form-section-title">Inventario y Env�o</h3>
        <div className="checkbox-group">
          <input type="checkbox" {...register('stock_disponible')} className="form-checkbox" />
          <label className="checkbox-label">Cantidad de producto disponible en stock</label>
        </div>
        {stockDisponible && (
          <div className="form-group">
            <label className="form-label">Cantidad disponible</label>
            <input {...register('cantidad_disponible', { valueAsNumber: true })} type="number" className="form-input" placeholder="0" />
            {errors.cantidad_disponible && <p className="form-error">{errors.cantidad_disponible.message}</p>}
            <p className="form-hint">Deja en 0 para inventario ilimitado</p>
          </div>
        )}
        <div className="checkbox-group checkbox-group-highlight">
          <input type="checkbox" {...register('envio_gratis')} className="form-checkbox" />
          <label className="checkbox-label">Env�o gratis</label>
        </div>
      </div>
      <div className="form-section">
        <h3 className="form-section-title">Im�genes del Producto *</h3>
        <ImageUploader imagenes={imageUpload.imagenes} onAgregarImagenes={imageUpload.agregarImagenes} onEliminarImagen={imageUpload.eliminarImagen} onMarcarPrincipal={imageUpload.marcarComoPrincipal} minImages={2} maxImages={5} puedeAgregar={imageUpload.puedeAgregar} />
        {!imageUpload.cumpleMinimo && <p className="form-error">Agrega al menos 2 im�genes</p>}
        {imageUpload.error && <p className="form-error">{imageUpload.error}</p>}
      </div>
      <div className="form-actions">
        {onCancel && <button type="button" onClick={onCancel} disabled={cargando} className="btn btn-secondary">Cancelar</button>}
        <button type="submit" disabled={cargando || !imageUpload.cumpleMinimo} className="btn btn-primary">
          {cargando ? (
            <>
              <Spinner size="small" />
              <span>Creando...</span>
            </>
          ) : (
            'Crear Producto'
          )}
        </button>
      </div>
    </form>
  );
}
