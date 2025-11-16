import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from './ui/Toast';
import { Spinner } from './ui/Spinner';
import { ImageUploader } from './ui/ImageUploader';
import { useImageUpload } from '../hooks/useImageUpload';
import { formatearPrecioInput, limpiarPrecioFormateado } from '../utils/formatters';
import { onboardingCache } from '../utils/onboardingCache';
import { filesToBase64Array, base64ToFile } from '../utils/fileToBase64';
import { productService } from '../data/productService';
import type { ProductoFormData, CategoriaProducto } from '../types';
import ProductPreview from './previews/ProductPreview';
import ImageCropModal from './ImageCropModal';
import RichTextEditor from './ui/RichTextEditor';
import '../styles/SplitLayout.css';
import '../styles/PreviewWindow.css';

// Función para extraer texto de HTML
const extractTextFromHTML = (html: string): string => {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
};

const productSchema = z.object({
  nombre: z.string().min(3, 'Mínimo 3 caracteres').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string()
    .min(1, 'La descripción es requerida')
    .refine((html) => {
      const texto = extractTextFromHTML(html);
      return texto.trim().length >= 10;
    }, 'La descripción debe tener al menos 10 caracteres')
    .refine((html) => {
      const texto = extractTextFromHTML(html);
      return texto.trim().length <= 5000; // Validar longitud del texto (no HTML)
    }, 'La descripción no puede exceder 5000 caracteres'),
  precio: z.string().min(1, 'El precio es requerido'),
  categoria_producto: z.enum(['tecnologia', 'ropa', 'hogar', 'alimentacion', 'salud', 'deportes', 'electronica', 'muebles', 'juguetes', 'libros']),
  envio_gratis: z.boolean(),
  stock_disponible: z.boolean(),
  cantidad_disponible: z.number().min(0, 'No puede ser negativo').optional(),
  // Campos de descuento
  tiene_descuento: z.boolean(),
  precio_original: z.string().optional(),
  // Campos específicos de categoría (opcionales)
  talla: z.string().optional(),
  color: z.string().optional(),
  material: z.string().optional(),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  peso: z.string().optional(),
  dimensiones: z.string().optional(),
  garantia: z.string().optional(),
  fecha_vencimiento: z.string().optional(),
  ingredientes: z.string().optional(),
  edad_recomendada: z.string().optional(),
  autor: z.string().optional(),
  editorial: z.string().optional(),
  isbn: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  onSuccess?: (productoId: number) => void;
  onCancel?: () => void;
  onFormChange?: (data: {
    formData: any;
    imagenes: File[];
    precioDisplay: string;
    precioOriginalDisplay: string;
    tieneDescuento: boolean;
  }) => void;
  onEditorHeightChange?: (height: number) => void;
  mode?: 'onboarding' | 'dashboard'; // Modo de operación: onboarding guarda en caché, dashboard guarda en BD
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

// Definir campos específicos por categoría
const CAMPOS_POR_CATEGORIA: Record<CategoriaProducto, string[]> = {
  ropa: ['talla', 'color', 'material', 'marca'],
  tecnologia: ['marca', 'modelo', 'garantia'],
  electronica: ['marca', 'modelo', 'garantia'],
  hogar: ['material', 'dimensiones', 'color'],
  alimentacion: ['fecha_vencimiento', 'peso', 'ingredientes'],
  salud: ['fecha_vencimiento', 'marca'],
  deportes: ['talla', 'marca', 'material'],
  muebles: ['material', 'dimensiones', 'color', 'peso'],
  juguetes: ['marca', 'edad_recomendada'],
  libros: ['autor', 'editorial', 'isbn'],
};

// Opciones para campos de selección
const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];
const COLORES_COMUNES = ['Negro', 'Blanco', 'Gris', 'Azul', 'Rojo', 'Verde', 'Amarillo', 'Rosa', 'Morado', 'Naranja', 'Café', 'Beige', 'Multicolor'];
const MATERIALES_COMUNES = ['Algodón', 'Poliéster', 'Lana', 'Seda', 'Cuero', 'Metal', 'Plástico', 'Madera', 'Vidrio', 'Cerámica', 'Otro'];

export default function ProductForm({ onSuccess, onCancel, onFormChange, onEditorHeightChange, mode = 'onboarding' }: ProductFormProps) {
  const [cargando, setCargando] = useState(false);
  const [precioDisplay, setPrecioDisplay] = useState('');
  const [precioOriginalDisplay, setPrecioOriginalDisplay] = useState('');
  const [isInitialMount, setIsInitialMount] = useState(true); // Estado en lugar de ref
  const [editorHeight, setEditorHeight] = useState(500); // Altura del editor de descripción
  const imageUpload = useImageUpload(5, 2);
  
  // Estados para el modal de recorte de imágenes
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [tempFile, setTempFile] = useState<File | null>(null);
  const [editingImageOrder, setEditingImageOrder] = useState<number | null>(null);
  
  // Refs para prevenir loops infinitos
  const isNotifyingParent = useRef(false);
  const isSavingImages = useRef(false);
  const isRestoringCache = useRef(false);
  const previousDataHash = useRef<string>('');
  const hasRestoredImages = useRef(false); // Nueva ref para controlar restauración de imágenes

  const { register, handleSubmit, formState: { errors }, watch, setValue, reset, control } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { envio_gratis: true, stock_disponible: true, cantidad_disponible: 0, precio: '', tiene_descuento: false, precio_original: '', descripcion: '' },
  });

  const stockDisponible = watch('stock_disponible');
  const categoriaSeleccionada = watch('categoria_producto');
  const tieneDescuento = watch('tiene_descuento');
  
  // Observar todos los cambios del formulario
  const formData = watch();

  // Memoizar los archivos de imágenes para evitar re-renders innecesarios
  const imagenesArchivos = useMemo(() => {
    const archivos = imageUpload.obtenerArchivos();
    console.log('🔄 [ProductForm] useMemo imagenesArchivos:', {
      cantidad: archivos.length,
      nombres: archivos.map(f => f.name),
      estadoHook: imageUpload.imagenes.length
    });
    return archivos;
  }, [imageUpload.imagenes]);

  // Notificar cambios al componente padre en tiempo real
  useEffect(() => {
    // No notificar durante la inicialización
    if (isNotifyingParent.current || isInitialMount) return;
    
    if (onFormChange) {
      // Crear hash de los datos actuales para detectar cambios reales
      const currentDataHash = JSON.stringify({
        formData,
        imagenesCount: imagenesArchivos.length,
        imagenesNames: imagenesArchivos.map(f => f.name).join(','),
        precioDisplay,
        precioOriginalDisplay,
        tieneDescuento,
      });
      
      // Solo notificar si los datos realmente cambiaron
      if (currentDataHash === previousDataHash.current) {
        return;
      }
      
      // Actualizar hash y notificar
      previousDataHash.current = currentDataHash;
      isNotifyingParent.current = true;
      
      setTimeout(() => {
        onFormChange({
          formData,
          imagenes: imagenesArchivos,
          precioDisplay,
          precioOriginalDisplay,
          tieneDescuento,
        });
        isNotifyingParent.current = false;
      }, 0);
    }
  }, [formData, imagenesArchivos, precioDisplay, precioOriginalDisplay, tieneDescuento, onFormChange]);

  // Cargar datos del caché al montar el componente (SOLO UNA VEZ)
  useEffect(() => {
    // Prevenir restauración múltiple
    if (isRestoringCache.current) return;
    
    const cachedProducto = onboardingCache.getProducto();
    
    if (cachedProducto && cachedProducto.data) {
      isRestoringCache.current = true;
      
      // Restaurar datos del formulario
      reset(cachedProducto.data as ProductFormValues);
      
      // Restaurar precio formateado en display
      if (cachedProducto.data.precio) {
        setPrecioDisplay(cachedProducto.data.precio);
      }
      
      toast.success('Datos del producto restaurados');
    }

    // Marcar que ya se completó la inicialización después de 1 segundo
    setTimeout(() => {
      setIsInitialMount(false);
    }, 1000);
  }, [reset]);

  // Restaurar imágenes en un useEffect separado DESPUÉS del montaje inicial
  useEffect(() => {
    // Solo ejecutar una vez cuando ya no estamos en el montaje inicial
    if (isInitialMount || hasRestoredImages.current) return;
    
    const cachedProducto = onboardingCache.getProducto();
    
    // Restaurar imágenes si existen
    if (cachedProducto?.imagenes && cachedProducto.imagenes.length > 0) {
      console.log('🖼️ [ProductForm] Restaurando imágenes del caché (después de init):', cachedProducto.imagenes.length);
      
      hasRestoredImages.current = true;
      
      // Convertir base64 a Files
      const files: File[] = [];
      for (let i = 0; i < cachedProducto.imagenes!.length; i++) {
        const base64 = cachedProducto.imagenes![i];
        const file = base64ToFile(base64, `producto_img${i + 1}.jpg`);
        console.log('📄 [ProductForm] File creado:', { nombre: file.name, size: file.size, type: file.type });
        files.push(file);
      }
      console.log('✅ [ProductForm] Total files creados para restaurar:', files.length);
      
      // Agregar las imágenes al hook
      const resultado = imageUpload.agregarImagenes(files);
      console.log('✅ [ProductForm] Resultado de agregar imágenes:', resultado);
      
      // Log del estado después de agregar
      setTimeout(() => {
        console.log('✅ [ProductForm] Estado del hook 100ms después:', imageUpload.imagenes.length);
      }, 100);
    }
  }, [isInitialMount]); // Se ejecuta cuando isInitialMount cambia de true a false

  // Auto-guardar datos del formulario mientras el usuario llena los campos
  useEffect(() => {
    // Debounce: guardar después de 1 segundo de inactividad
    const timer = setTimeout(() => {
      if (formData.nombre || formData.descripcion || formData.precio) {
        const cachedProducto = onboardingCache.getProducto();
        const imagenesBase64 = cachedProducto?.imagenes || [];
        
        onboardingCache.saveProducto(formData as Partial<ProductoFormData>, imagenesBase64);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData]);

  // Guardar imágenes automáticamente cuando cambien
  useEffect(() => {
    // No guardar durante la inicialización/restauración
    if (isInitialMount || isSavingImages.current) return;
    
    const guardarImagenes = async () => {
      const archivos = imageUpload.obtenerArchivos();
      
      if (archivos.length > 0) {
        isSavingImages.current = true;
        
        try {
          const imagenesBase64 = await filesToBase64Array(archivos);
          const cachedProducto = onboardingCache.getProducto();
          const productData = cachedProducto?.data || formData;
          
          onboardingCache.saveProducto(productData as Partial<ProductoFormData>, imagenesBase64);
        } catch (error) {
        } finally {
          setTimeout(() => {
            isSavingImages.current = false;
          }, 100);
        }
      }
    };
    
    guardarImagenes();
  }, [imageUpload.imagenes]);

  const handlePrecioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value;
    const formateado = formatearPrecioInput(valor);
    setPrecioDisplay(formateado);
    setValue('precio', formateado);
  };

  const handlePrecioOriginalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value;
    const formateado = formatearPrecioInput(valor);
    setPrecioOriginalDisplay(formateado);
    setValue('precio_original', formateado);
  };

  // Wrapper para agregar imágenes con recorte
  const handleAgregarImagenesConRecorte = (files: FileList | File[]) => {
    const filesArray = Array.from(files);
    
    if (filesArray.length === 0) return false;
    
    // Validar que no exceda el máximo
    if (imageUpload.imagenes.length >= 5) {
      toast.error('Máximo 5 imágenes permitidas');
      return false;
    }
    
    // Validar tipo de archivo
    const primeraImagen = filesArray[0];
    if (!primeraImagen.type.startsWith('image/')) {
      toast.error('Solo se permiten archivos de imagen');
      return false;
    }
    
    // Abrir modal de recorte
    const imageUrl = URL.createObjectURL(primeraImagen);
    setImageToCrop(imageUrl);
    setTempFile(primeraImagen);
    setCropModalOpen(true);
    
    return true;
  };

  // Handler cuando se completa el recorte
  const handleCropComplete = (croppedBlob: Blob) => {
    if (!tempFile) return;

    // Convertir el blob recortado a File con timestamp único para evitar caché
    const timestamp = Date.now();
    const fileName = tempFile.name.replace(/\.[^/.]+$/, '') + `_${timestamp}.jpg`;
    const croppedFile = new File([croppedBlob], fileName, {
      type: 'image/jpeg',
      lastModified: timestamp,
    });

    // Si estamos editando una imagen existente, reemplazarla
    if (editingImageOrder !== null) {
      imageUpload.reemplazarImagen(editingImageOrder, croppedFile, tempFile);
      toast.success('Imagen actualizada correctamente');
      
      // Forzar actualización del preview
      setTimeout(() => {
        if (onFormChange) {
          const archivos = imageUpload.obtenerArchivos();
          onFormChange({
            formData,
            imagenes: archivos,
            precioDisplay,
            precioOriginalDisplay,
            tieneDescuento,
          });
        }
      }, 100);
    } else {
      // Agregar nueva imagen
      imageUpload.agregarImagenes([croppedFile], [tempFile]);
      toast.success('Imagen agregada correctamente');
    }

    // Cerrar modal y limpiar
    handleCropCancel();
  };

  // Handler para cancelar el recorte
  const handleCropCancel = () => {
    if (imageToCrop) {
      URL.revokeObjectURL(imageToCrop);
    }
    setCropModalOpen(false);
    setImageToCrop(null);
    setTempFile(null);
    setEditingImageOrder(null);
  };

  // Handler para re-editar una imagen existente
  const handleReajustarImagen = (orden: number) => {
    const imagenActual = imageUpload.imagenes.find(img => img.orden === orden);
    if (!imagenActual) {
      toast.error('No se encontró la imagen');
      return;
    }

    // Usar la imagen original si existe, sino usar la actual
    const archivoParaRecortar = imagenActual.originalFile || imagenActual.file;
    
    // Crear URL temporal para el cropper
    const imageUrl = URL.createObjectURL(archivoParaRecortar);
    setImageToCrop(imageUrl);
    setTempFile(archivoParaRecortar);
    setEditingImageOrder(orden);
    setCropModalOpen(true);
  };

  // Función para renderizar campos específicos según categoría
  const renderCamposEspecificos = () => {
    if (!categoriaSeleccionada) return null;

    const campos = CAMPOS_POR_CATEGORIA[categoriaSeleccionada as CategoriaProducto];
    if (!campos || campos.length === 0) return null;

    return (
      <div className="space-y-4 p-4 bg-amarillo-primario bg-opacity-10 border-2 border-amarillo-secundario rounded-lg">
        <h3 className="font-semibold text-lg text-negro-texto flex items-center gap-2">
          <svg className="w-5 h-5 text-amarillo-secundario" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Información específica de {CATEGORIAS_PRODUCTO.find(c => c.value === categoriaSeleccionada)?.label}
        </h3>
        
        {campos.includes('talla') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Talla</label>
            <select {...register('talla')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario">
              <option value="">Selecciona una talla</option>
              {TALLAS_ROPA.map(talla => <option key={talla} value={talla}>{talla}</option>)}
            </select>
          </div>
        )}

        {campos.includes('color') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Color</label>
            <select {...register('color')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario">
              <option value="">Selecciona un color</option>
              {COLORES_COMUNES.map(color => <option key={color} value={color}>{color}</option>)}
            </select>
          </div>
        )}

        {campos.includes('material') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Material</label>
            <select {...register('material')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario">
              <option value="">Selecciona un material</option>
              {MATERIALES_COMUNES.map(material => <option key={material} value={material}>{material}</option>)}
            </select>
          </div>
        )}

        {campos.includes('marca') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Marca</label>
            <input {...register('marca')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: Nike, Samsung..." />
          </div>
        )}

        {campos.includes('modelo') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Modelo</label>
            <input {...register('modelo')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: Galaxy S23..." />
          </div>
        )}

        {campos.includes('garantia') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Garantía</label>
            <input {...register('garantia')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: 12 meses" />
          </div>
        )}

        {campos.includes('peso') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Peso</label>
            <input {...register('peso')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: 500g, 1kg..." />
          </div>
        )}

        {campos.includes('dimensiones') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Dimensiones</label>
            <input {...register('dimensiones')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: 30x20x15 cm" />
          </div>
        )}

        {campos.includes('fecha_vencimiento') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Fecha de vencimiento</label>
            <input {...register('fecha_vencimiento')} type="date" className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" />
          </div>
        )}

        {campos.includes('ingredientes') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Ingredientes</label>
            <textarea {...register('ingredientes')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" rows={3} placeholder="Lista de ingredientes..." />
          </div>
        )}

        {campos.includes('edad_recomendada') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Edad recomendada</label>
            <input {...register('edad_recomendada')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: 3+ años" />
          </div>
        )}

        {campos.includes('autor') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Autor</label>
            <input {...register('autor')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Nombre del autor" />
          </div>
        )}

        {campos.includes('editorial') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">Editorial</label>
            <input {...register('editorial')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Nombre de la editorial" />
          </div>
        )}

        {campos.includes('isbn') && (
          <div>
            <label className="block text-sm font-medium mb-1 text-negro-texto">ISBN</label>
            <input {...register('isbn')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="978-3-16-148410-0" />
          </div>
        )}
      </div>
    );
  };

  const onSubmit = async (data: ProductFormValues) => {
    console.log('🚀 [ProductForm] ========================================');
    console.log('🚀 [ProductForm] SUBMIT INICIADO - Modo:', mode);
    console.log('🚀 [ProductForm] ========================================');
    console.log('📋 [ProductForm] Datos del formulario:', data);
    console.log('🖼️ [ProductForm] Cantidad de imágenes:', imageUpload.imagenes.length);
    console.log('✅ [ProductForm] Cumple mínimo de imágenes:', imageUpload.cumpleMinimo);
    
    if (!imageUpload.cumpleMinimo) {
      console.log('❌ [ProductForm] ERROR: No cumple mínimo de imágenes');
      toast.error('Debes agregar al menos 2 imágenes del producto');
      return;
    }

    // Validar que precio no esté vacío
    const precioNumerico = limpiarPrecioFormateado(data.precio);
    console.log('💰 [ProductForm] Precio numérico:', precioNumerico);
    
    if (precioNumerico === 0) {
      console.log('❌ [ProductForm] ERROR: Precio es 0');
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    try {
      console.log('⏳ [ProductForm] Iniciando guardado...');
      setCargando(true);
      
      const productData: Partial<ProductoFormData> = {
        nombre: data.nombre,
        descripcion: data.descripcion,
        descripcion_altura: editorHeight, // Guardar altura del editor
        precio: data.precio,
        categoria_producto: data.categoria_producto,
        envio_gratis: data.envio_gratis,
        stock_disponible: data.stock_disponible,
        cantidad_disponible: data.cantidad_disponible || 0,
        // Campos de descuento
        tiene_descuento: data.tiene_descuento,
        ...(data.tiene_descuento && data.precio_original && { precio_original: data.precio_original }),
        // Incluir campos específicos si existen
        ...(data.talla && { talla: data.talla }),
        ...(data.color && { color: data.color }),
        ...(data.material && { material: data.material }),
        ...(data.marca && { marca: data.marca }),
        ...(data.modelo && { modelo: data.modelo }),
        ...(data.peso && { peso: data.peso }),
        ...(data.dimensiones && { dimensiones: data.dimensiones }),
        ...(data.garantia && { garantia: data.garantia }),
        ...(data.fecha_vencimiento && { fecha_vencimiento: data.fecha_vencimiento }),
        ...(data.ingredientes && { ingredientes: data.ingredientes }),
        ...(data.edad_recomendada && { edad_recomendada: data.edad_recomendada }),
        ...(data.autor && { autor: data.autor }),
        ...(data.editorial && { editorial: data.editorial }),
        ...(data.isbn && { isbn: data.isbn }),
      };
      
      const archivos = imageUpload.obtenerArchivos();
      
      if (mode === 'dashboard') {
        // Modo Dashboard: Crear producto directamente en BD
        console.log('💾 [ProductForm] Modo Dashboard: Creando producto en BD...');
        
        // 1. Crear producto sin imágenes
        const productoCreado = await productService.crear(productData as Omit<ProductoFormData, 'imagenes'>);
        console.log('✅ [ProductForm] Producto creado:', productoCreado);
        
        // 2. Agregar imágenes al producto
        console.log('📸 [ProductForm] Agregando', archivos.length, 'imágenes...');
        await productService.agregarImagenes(productoCreado.producto_id, archivos);
        console.log('✅ [ProductForm] Imágenes agregadas exitosamente');
        
        toast.success('Producto creado exitosamente');
        
        if (onSuccess) {
          onSuccess(productoCreado.producto_id);
        }
      } else {
        // Modo Onboarding: Guardar en caché
        console.log('💾 [ProductForm] Modo Onboarding: Guardando en caché...');
        
        // Convertir imágenes a base64 para guardar en caché
        const imagenesBase64 = await filesToBase64Array(archivos);
        
        // Guardar en caché (NO en BD todavía)
        onboardingCache.saveProducto(productData, imagenesBase64);
        
        if (onSuccess) {
          onSuccess(0); // Pasamos 0 como placeholder en modo onboarding
        }
      }
    } catch (error) {
      console.error('❌ [ProductForm] Error:', error);
      toast.error(error instanceof Error ? error.message : 'Error al guardar producto');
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
          <Controller
            name="descripcion"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                value={field.value}
                onChange={field.onChange}
                placeholder="Describe el producto de forma detallada. Puedes agregar formato, listas e imágenes..."
                onHeightChange={(height) => {
                  setEditorHeight(height); // Guardar altura localmente
                  if (onEditorHeightChange) {
                    onEditorHeightChange(height); // Notificar al padre
                  }
                }}
              />
            )}
          />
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
          <div className="flex items-center gap-2">
            <span className="text-gray-700 font-semibold text-lg">$</span>
            <input 
              type="text" 
              value={precioDisplay} 
              onChange={handlePrecioChange}
              className="flex-1 p-2 border rounded focus:ring-2 focus:ring-blue-500" 
              placeholder="0" 
            />
          </div>
          {errors.precio && <p className="text-red-600 text-sm mt-1">{errors.precio.message}</p>}
          {!tieneDescuento && <p className="text-xs text-gray-500 mt-1">Este será el precio de venta del producto</p>}
        </div>

        {/* Sección de descuento */}
        <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <input 
              type="checkbox" 
              {...register('tiene_descuento')} 
              className="w-4 h-4 text-red-600 focus:ring-red-500" 
              id="tiene_descuento"
            />
            <label htmlFor="tiene_descuento" className="text-sm font-bold text-red-700 cursor-pointer">
              🏷️ Este producto tiene descuento
            </label>
          </div>
          
          {tieneDescuento && (
            <div className="space-y-3 mt-3 pl-6 border-l-4 border-red-400">
              <div>
                <label className="block text-sm font-medium mb-1 text-red-900">Precio original (antes del descuento) *</label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 font-semibold text-lg">$</span>
                  <input 
                    type="text" 
                    value={precioOriginalDisplay} 
                    onChange={handlePrecioOriginalChange}
                    className="flex-1 p-2 border-2 border-red-300 rounded focus:ring-2 focus:ring-red-500 bg-white" 
                    placeholder="0" 
                  />
                </div>
                {errors.precio_original && <p className="text-red-600 text-sm mt-1">{errors.precio_original.message}</p>}
                <p className="text-xs text-gray-600 mt-1">El precio que tenía antes de aplicar el descuento</p>
              </div>
              
              <div className="bg-white p-3 rounded border-2 border-red-200">
                <p className="text-xs text-gray-600 mb-1">Precio con descuento:</p>
                <p className="text-lg font-bold text-red-600">{precioDisplay || '$0'}</p>
                {precioOriginalDisplay && precioDisplay && (
                  <p className="text-sm text-green-600 font-semibold mt-1">
                    💰 Ahorro: {(() => {
                      const original = parseFloat(precioOriginalDisplay.replace(/[^0-9]/g, ''));
                      const actual = parseFloat(precioDisplay.replace(/[^0-9]/g, ''));
                      const porcentaje = original > 0 ? Math.round(((original - actual) / original) * 100) : 0;
                      const ahorro = original - actual;
                      return porcentaje > 0 && ahorro > 0 
                        ? `${porcentaje}% (${formatearPrecioInput(ahorro.toString())})`
                        : 'Ingresa ambos precios';
                    })()}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Campos específicos según categoría */}
      {renderCamposEspecificos()}
      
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
        <ImageUploader imagenes={imageUpload.imagenes} onAgregarImagenes={handleAgregarImagenesConRecorte} onEliminarImagen={imageUpload.eliminarImagen} onMarcarPrincipal={imageUpload.marcarComoPrincipal} onReajustarImagen={handleReajustarImagen} minImages={2} maxImages={5} puedeAgregar={imageUpload.puedeAgregar} />
        {!imageUpload.cumpleMinimo && <p className="text-red-600 text-sm">Agrega al menos 2 imágenes</p>}
        {imageUpload.error && <p className="text-red-600 text-sm">{imageUpload.error}</p>}
      </div>
      <div className="flex gap-3 pt-4">
        {onCancel && <button type="button" onClick={onCancel} disabled={cargando} className="flex-1 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50">Cancelar</button>}
        <button 
          type="submit" 
          disabled={cargando || !imageUpload.cumpleMinimo}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {cargando ? <><Spinner size="small" />Creando...</> : 'Crear Producto'}
        </button>
      </div>

      {/* Modal de recorte de imagen */}
      {cropModalOpen && imageToCrop && (
        <ImageCropModal
          image={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={1.8}
          title="Ajustar imagen del producto"
        />
      )}
    </form>
  );
}

export { ProductPreview };
