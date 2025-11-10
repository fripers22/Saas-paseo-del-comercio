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

  // Cargar datos del caché al montar el componente
  useEffect(() => {
    console.log('🔄 [ProductForm] Cargando datos desde caché...');
    const cachedProducto = onboardingCache.getProducto();
    
    if (cachedProducto && cachedProducto.data) {
      console.log('📥 [ProductForm] Datos de producto encontrados en caché', cachedProducto.data);
      
      // Restaurar datos del formulario
      reset(cachedProducto.data as ProductFormValues);
      
      // Restaurar precio formateado en display
      if (cachedProducto.data.precio) {
        setPrecioDisplay(cachedProducto.data.precio);
      }
      
      // Restaurar imágenes si existen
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
            // Agregar las imágenes al hook de upload
            imageUpload.agregarImagenes(files);
          } catch (error) {
            console.error('Error restaurando imágenes:', error);
          }
        };
        restaurarImagenes();
      }
      
      toast.success('Datos del producto restaurados');
    } else {
      console.log('ℹ️ [ProductForm] No hay datos de producto en caché');
    }
  }, [reset]);

  // Auto-guardar datos del formulario mientras el usuario llena los campos
  const formData = watch();
  useEffect(() => {
    // Debounce: guardar después de 1 segundo de inactividad
    const timer = setTimeout(() => {
      if (formData.nombre || formData.descripcion || formData.precio) {
        const cachedProducto = onboardingCache.getProducto();
        const imagenesBase64 = cachedProducto?.imagenes || [];
        
        onboardingCache.saveProducto(formData as Partial<ProductoFormData>, imagenesBase64);
        console.log('💾 [ProductForm] Datos auto-guardados en caché');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData]);

  // Guardar imágenes automáticamente cuando cambien
  useEffect(() => {
    const guardarImagenes = async () => {
      const archivos = imageUpload.obtenerArchivos();
      if (archivos.length > 0) {
        try {
          const imagenesBase64 = await filesToBase64Array(archivos);
          const cachedProducto = onboardingCache.getProducto();
          const productData = cachedProducto?.data || formData;
          
          onboardingCache.saveProducto(productData as Partial<ProductoFormData>, imagenesBase64);
          console.log('✅ [ProductForm] Imágenes guardadas automáticamente en caché');
        } catch (error) {
          console.error('❌ [ProductForm] Error guardando imágenes:', error);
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
      toast.error('Debes agregar al menos 2 imágenes del producto');
      return;
    }

    // Validar que precio no esté vacío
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
      
      // Convertir imágenes a base64 para guardar en caché
      const archivos = imageUpload.obtenerArchivos();
      const imagenesBase64 = await filesToBase64Array(archivos);
      
      // Guardar en caché (NO en BD todavía)
      onboardingCache.saveProducto(productData, imagenesBase64);
      
      console.log('✅ [ProductForm] Datos de producto guardados en caché');
      toast.success('¡Datos de producto guardados! Finalizando...');
      
      if (onSuccess) {
        // Ya no pasamos producto_id porque no se creó en BD todavía
        onSuccess(0); // Pasamos 0 como placeholder
      }
    } catch (error) {
      console.error('❌ [ProductForm] Error:', error);
      toast.error(error instanceof Error ? error.message : 'Error al guardar datos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Información del Producto</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Nombre del producto *</label>
          <input {...register('nombre')} className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" placeholder="Ej: Camiseta deportiva" />
          {errors.nombre && <p className="text-red-600 text-sm mt-1">{errors.nombre.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Descripción *</label>
          <textarea {...register('descripcion')} className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" rows={3} placeholder="Describe el producto..." />
          {errors.descripcion && <p className="text-red-600 text-sm mt-1">{errors.descripcion.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoría *</label>
          <select {...register('categoria_producto')} className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500">
            <option value="">Selecciona una categoría</option>
            {CATEGORIAS_PRODUCTO.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
          </select>
          {errors.categoria_producto && <p className="text-red-600 text-sm mt-1">{errors.categoria_producto.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Precio *</label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <input 
              type="text" 
              value={precioDisplay} 
              onChange={handlePrecioChange}
              className="w-full p-2 pl-8 border rounded focus:ring-2 focus:ring-blue-500" 
              placeholder="0" 
            />
          </div>
          {errors.precio && <p className="text-red-600 text-sm mt-1">{errors.precio.message}</p>}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Inventario y Envío</h3>
        <div className="flex items-center gap-2">
          <input type="checkbox" {...register('stock_disponible')} className="w-4 h-4" />
          <label className="text-sm font-medium">Cantidad de producto disponible en stock</label>
        </div>
        {stockDisponible && (
          <div>
            <label className="block text-sm font-medium mb-1">Cantidad disponible</label>
            <input {...register('cantidad_disponible', { valueAsNumber: true })} type="number" className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" placeholder="0" />
            {errors.cantidad_disponible && <p className="text-red-600 text-sm mt-1">{errors.cantidad_disponible.message}</p>}
            <p className="text-xs text-gray-500 mt-1">Deja en 0 para inventario ilimitado</p>
          </div>
        )}
        <div className="flex items-center gap-2 p-3 bg-blue-50 rounded border border-blue-200">
          <input type="checkbox" {...register('envio_gratis')} className="w-4 h-4" />
          <label className="text-sm font-medium text-blue-900">Envío gratis</label>
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Imágenes del Producto *</h3>
        <ImageUploader imagenes={imageUpload.imagenes} onAgregarImagenes={imageUpload.agregarImagenes} onEliminarImagen={imageUpload.eliminarImagen} onMarcarPrincipal={imageUpload.marcarComoPrincipal} minImages={2} maxImages={5} puedeAgregar={imageUpload.puedeAgregar} />
        {!imageUpload.cumpleMinimo && <p className="text-red-600 text-sm">Agrega al menos 2 imágenes</p>}
        {imageUpload.error && <p className="text-red-600 text-sm">{imageUpload.error}</p>}
      </div>
      <div className="flex gap-3 pt-4">
        {onCancel && <button type="button" onClick={onCancel} disabled={cargando} className="flex-1 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50">Cancelar</button>}
        <button type="submit" disabled={cargando || !imageUpload.cumpleMinimo} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">{cargando ? <><Spinner size="small" />Creando...</> : 'Crear Producto'}</button>
      </div>
    </form>
  );
}
