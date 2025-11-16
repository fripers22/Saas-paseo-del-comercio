import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect, useRef } from 'react';
import { toast } from './ui/Toast';
import { Spinner } from './ui/Spinner';
import { MapSelector } from './MapSelector';
import StorePreview from './previews/StorePreview';
import ImageCropModal from './ImageCropModal';
import { 
  validarNumeroWhatsApp, 
  generarEnlaceWhatsApp,
  generarUrlInstagram,
  generarUrlFacebook,
  validarUsuarioInstagram,
  validarUsuarioFacebook
} from '../utils/formatters';
import { onboardingCache } from '../utils/onboardingCache';
import { fileToBase64, base64ToFile } from '../utils/fileToBase64';
import { VALIDATION_MESSAGES, FORM_LABELS } from '../utils/strings';
import type { TiendaFormData } from '../types';
import '../styles/SplitLayout.css';
import '../styles/PreviewWindow.css';

const storeSchema = z.object({
  nombre: z.string().min(3, VALIDATION_MESSAGES.MIN_CHARS(3)).max(100, VALIDATION_MESSAGES.MAX_CHARS(100)),
  descripcion: z.string().min(10, VALIDATION_MESSAGES.MIN_CHARS(10)).max(500, VALIDATION_MESSAGES.MAX_CHARS(500)),
  categoria: z.enum(['local', 'online', 'servicios', 'restaurante', 'belleza', 'automotriz', 'ropa', 'tecnologia', 'hogar', 'salud'], {
    message: 'Selecciona una categoría'
  }),
  telefono: z.string().min(7, VALIDATION_MESSAGES.INVALID_PHONE),
  email: z.string().email(VALIDATION_MESSAGES.INVALID_EMAIL),
  whatsapp: z.string()
    .min(7, VALIDATION_MESSAGES.MIN_DIGITS(7))
    .refine(
      (val) => {
        const limpio = val.replace(/\D/g, '');
        return limpio.length >= 7 && limpio.length <= 12;
      },
      { message: VALIDATION_MESSAGES.WHATSAPP_NO_COUNTRY_CODE }
    ),
  direccion_fisica: z.string().optional(),
  horarios: z.string().optional(),
  hora_apertura: z.string().optional(),
  hora_cierre: z.string().optional(),
  latitud: z.number().optional(),
  longitud: z.number().optional(),
  dias_activos: z.array(z.string()).min(1, 'Selecciona al menos un día'),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
});

type StoreFormValues = z.infer<typeof storeSchema>;

interface CreateStoreFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  onFormChange?: (data: {
    formData: any;
    fotoPerfil: File | null;
    fotoPortada: File | null;
    countryCode: string;
  }) => void;
}

const CATEGORIAS = [
  { value: 'local', label: 'Local comercial' },
  { value: 'online', label: 'Tienda online' },
  { value: 'servicios', label: 'Servicios' },
  { value: 'restaurante', label: 'Restaurante/Comida' },
  { value: 'belleza', label: 'Belleza y estética' },
  { value: 'automotriz', label: 'Automotriz' },
  { value: 'ropa', label: 'Ropa y accesorios' },
  { value: 'tecnologia', label: 'Tecnología' },
  { value: 'hogar', label: 'Hogar y decoración' },
  { value: 'salud', label: 'Salud y bienestar' },
];

const DIAS_SEMANA = [
  { value: 'lunes', label: 'Lunes' },
  { value: 'martes', label: 'Martes' },
  { value: 'miercoles', label: 'Miércoles' },
  { value: 'jueves', label: 'Jueves' },
  { value: 'viernes', label: 'Viernes' },
  { value: 'sabado', label: 'Sábado' },
  { value: 'domingo', label: 'Domingo' },
];

// Generar opciones de horas (cadía 30 minutos)
const generarOpcionesHoras = () => {
  const opciones = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hora = h.toString().padStart(2, '0');
      const minuto = m.toString().padStart(2, '0');
      opciones.push(`${hora}:${minuto}`);
    }
  }
  return opciones;
};

const OPCIONES_HORAS = generarOpcionesHoras();

// Codigos de pais con banderas
const COUNTRY_CODES = [
  { code: '57', country: 'Colombia', flag: '🇨🇴' },
  { code: '1', country: 'Estados Unidos/Canadá', flag: '🇺🇸' },
  { code: '52', country: 'México', flag: '🇲🇽' },
  { code: '54', country: 'Argentina', flag: '🇦🇷' },
  { code: '55', country: 'Brasil', flag: '🇧🇷' },
  { code: '56', country: 'Chile', flag: '🇨🇱' },
  { code: '51', country: 'Perú', flag: '🇵🇪' },
  { code: '58', country: 'Venezuela', flag: '🇻🇪' },
  { code: '593', country: 'Ecuador', flag: '🇪🇨' },
  { code: '595', country: 'Paraguay', flag: '🇵🇾' },
  { code: '598', country: 'Uruguay', flag: '🇺🇾' },
  { code: '591', country: 'Bolivia', flag: '🇧🇴' },
  { code: '34', country: 'España', flag: '🇪🇸' },
];

export default function FormularioCrearTienda({ onSuccess, onCancel, onFormChange }: CreateStoreFormProps) {
  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);
  const [fotoPortada, setFotoPortada] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const [mapPosition, setMapPosition] = useState<[number, number] | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [countryCode, setCountryCode] = useState('57'); // Colombia por defecto
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  
  // Estados para el modal de recorte de imágenes
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [cropType, setCropType] = useState<'perfil' | 'portada' | null>(null);
  const [tempFile, setTempFile] = useState<File | null>(null);
  
  // Estados para mantener las imágenes originales sin recortar
  const [fotoPerfilOriginal, setFotoPerfilOriginal] = useState<File | null>(null);
  const [fotoPortadaOriginal, setFotoPortadaOriginal] = useState<File | null>(null);
  
  // Ref para evitar loop infinito en onFormChange
  const isNotifyingParent = useRef(false);
  
  // Refs para evitar loops en guardado de imágenes originales
  const isSavingPerfilOriginal = useRef(false);
  const isSavingPortadaOriginal = useRef(false);
  
  // Coordenadías por defecto (Bucaramanga, Santander)
  const DEFAULT_COORDS: [number, number] = [7.1193, -73.1227];

  const { register, handleSubmit, formState: { errors }, watch, setValue, reset } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: { dias_activos: [] },
  });

  const diasActivos = watch('dias_activos');
  const horaApertura = watch('hora_apertura');
  const horaCierre = watch('hora_cierre');
  const whatsappValue = watch('whatsapp');
  const instagramValue = watch('instagram');
  const facebookValue = watch('facebook');
  
  // Observar todos los cambios del formulario
  const formData = watch();
  
  // Estado para el enlace de WhatsApp
  const [whatsappLink, setWhatsappLink] = useState<string>('');
  const [showWhatsappTooltip, setShowWhatsappTooltip] = useState<boolean>(false);

  // Notificar cambios al componente padre en tiempo real
  useEffect(() => {
    if (onFormChange && !isNotifyingParent.current) {
      isNotifyingParent.current = true;
      onFormChange({
        formData,
        fotoPerfil,
        fotoPortada,
        countryCode,
      });
      // Reset el flag después de un tick
      setTimeout(() => {
        isNotifyingParent.current = false;
      }, 0);
    }
  }, [formData, fotoPerfil, fotoPortada, countryCode, onFormChange]);

  // Cargar datos del cache al montar el componente
  useEffect(() => {
    const cachedTienda = onboardingCache.getTienda();
    
    if (cachedTienda && cachedTienda.data) {
      
      // Procesar whatsapp para separar codigo de pais del numero
      const datosRestaurados = { ...cachedTienda.data };
      if (datosRestaurados.whatsapp) {
        
        // Verificar si el whatsapp tiene codigo de pais (empieza con 57, 58, etc)
        const codigosPosibles = COUNTRY_CODES.map(c => c.code);
        let numeroSinCodigo = datosRestaurados.whatsapp;
        
        for (const codigo of codigosPosibles) {
          if (datosRestaurados.whatsapp.startsWith(codigo)) {
            numeroSinCodigo = datosRestaurados.whatsapp.slice(codigo.length);
            setCountryCode(codigo);
            break;
          }
        }
        
        datosRestaurados.whatsapp = numeroSinCodigo;
      }
      
      // Restaurar datos del formulario
      reset(datosRestaurados as StoreFormValues);
      
      // Restaurar posición del mapa si existe
      if (cachedTienda.data.latitud && cachedTienda.data.longitud) {
        setMapPosition([cachedTienda.data.latitud, cachedTienda.data.longitud]);
      }
      
      // Restaurar fotos si existen (convertir de base64 a File)
      if (cachedTienda.fotoPerfil) {
        try {
          const file = base64ToFile(cachedTienda.fotoPerfil, 'perfil.jpg');
          setFotoPerfil(file);
        } catch (error) {
        }
      } else {
      }
      
      // Restaurar imagen original de perfil si existe
      if (cachedTienda.fotoPerfilOriginal) {
        try {
          const file = base64ToFile(cachedTienda.fotoPerfilOriginal, 'perfil-original.jpg');
          setFotoPerfilOriginal(file);
        } catch (error) {
        }
      }
      
      if (cachedTienda.fotoPortada) {
        try {
          const file = base64ToFile(cachedTienda.fotoPortada, 'portada.jpg');
          setFotoPortada(file);
        } catch (error) {
        }
      } else {
      }
      
      // Restaurar imagen original de portada si existe
      if (cachedTienda.fotoPortadaOriginal) {
        try {
          const file = base64ToFile(cachedTienda.fotoPortadaOriginal, 'portada-original.jpg');
          setFotoPortadaOriginal(file);
        } catch (error) {
        }
      }
      
      toast.success('Datos restaurados desde la última sesión');
    } else {
    }
  }, [reset]);

  // Guardar foto de perfil en cache automáticamente cuando cambie
  useEffect(() => {
    if (fotoPerfil) {
      
      const GuardarFotoPerfil = async () => {
        try {
          const fotoPerfilBase64 = await fileToBase64(fotoPerfil);
          
          const cacheddata = onboardingCache.getTienda();
          
          const formdata = cacheddata?.data || {};
          const fotoPortadaBase64 = cacheddata?.fotoPortada;
          const fotoPerfilOriginalBase64 = cacheddata?.fotoPerfilOriginal;
          const fotoPortadaOriginalBase64 = cacheddata?.fotoPortadaOriginal;
          
          onboardingCache.saveTienda(
            formdata, 
            fotoPerfilBase64, 
            fotoPortadaBase64,
            fotoPerfilOriginalBase64,
            fotoPortadaOriginalBase64
          );
        } catch (error) {
        }
      };
      GuardarFotoPerfil();
    }
  }, [fotoPerfil]);

  // Guardar foto de portada en cache automáticamente cuando cambie
  useEffect(() => {
    if (fotoPortada) {
      
      const GuardarfotoPortada = async () => {
        try {
          const fotoPortadaBase64 = await fileToBase64(fotoPortada);
          
          const cacheddata = onboardingCache.getTienda();
          
          const formdata = cacheddata?.data || {};
          const fotoPerfilBase64 = cacheddata?.fotoPerfil;
          const fotoPerfilOriginalBase64 = cacheddata?.fotoPerfilOriginal;
          const fotoPortadaOriginalBase64 = cacheddata?.fotoPortadaOriginal;
          
          onboardingCache.saveTienda(
            formdata, 
            fotoPerfilBase64, 
            fotoPortadaBase64,
            fotoPerfilOriginalBase64,
            fotoPortadaOriginalBase64
          );
        } catch (error) {
        }
      };
      GuardarfotoPortada();
    }
  }, [fotoPortada]);

  // Guardar imagen ORIGINAL de perfil cuando cambie
  useEffect(() => {
    if (fotoPerfilOriginal && !isSavingPerfilOriginal.current) {
      isSavingPerfilOriginal.current = true;
      
      const GuardarPerfilOriginal = async () => {
        try {
          const fotoPerfilOriginalBase64 = await fileToBase64(fotoPerfilOriginal);
          
          const cacheddata = onboardingCache.getTienda();
          
          const formdata = cacheddata?.data || {};
          const fotoPerfilBase64 = cacheddata?.fotoPerfil;
          const fotoPortadaBase64 = cacheddata?.fotoPortada;
          const fotoPortadaOriginalBase64 = cacheddata?.fotoPortadaOriginal;
          
          onboardingCache.saveTienda(
            formdata, 
            fotoPerfilBase64, 
            fotoPortadaBase64,
            fotoPerfilOriginalBase64,
            fotoPortadaOriginalBase64
          );
        } catch (error) {
        } finally {
          setTimeout(() => {
            isSavingPerfilOriginal.current = false;
          }, 100);
        }
      };
      GuardarPerfilOriginal();
    }
  }, [fotoPerfilOriginal]);

  // Guardar imagen ORIGINAL de portada cuando cambie
  useEffect(() => {
    if (fotoPortadaOriginal && !isSavingPortadaOriginal.current) {
      isSavingPortadaOriginal.current = true;
      
      const GuardarPortadaOriginal = async () => {
        try {
          const fotoPortadaOriginalBase64 = await fileToBase64(fotoPortadaOriginal);
          
          const cacheddata = onboardingCache.getTienda();
          
          const formdata = cacheddata?.data || {};
          const fotoPerfilBase64 = cacheddata?.fotoPerfil;
          const fotoPortadaBase64 = cacheddata?.fotoPortada;
          const fotoPerfilOriginalBase64 = cacheddata?.fotoPerfilOriginal;
          
          onboardingCache.saveTienda(
            formdata, 
            fotoPerfilBase64, 
            fotoPortadaBase64,
            fotoPerfilOriginalBase64,
            fotoPortadaOriginalBase64
          );
        } catch (error) {
        } finally {
          setTimeout(() => {
            isSavingPortadaOriginal.current = false;
          }, 100);
        }
      };
      GuardarPortadaOriginal();
    }
  }, [fotoPortadaOriginal]);

  // Actualizar el campo horarios cuando cambien las horas
  useEffect(() => {
    if (horaApertura && horaCierre) {
      setValue('horarios', `${horaApertura} - ${horaCierre}`);
    }
  }, [horaApertura, horaCierre, setValue]);

  // Actualizar latitud y longitud cuando cambie la posición del mapa
  useEffect(() => {
    if (mapPosition) {
      setValue('latitud', mapPosition[0]);
      setValue('longitud', mapPosition[1]);
    }
  }, [mapPosition, setValue]);

  // Generar enlace de WhatsApp cuando cambie el número o código de país
  useEffect(() => {
    if (whatsappValue) {
      // Combinar código de país con el número ingresado
      const numeroCompleto = countryCode + whatsappValue;
      if (validarNumeroWhatsApp(numeroCompleto)) {
        const link = generarEnlaceWhatsApp(numeroCompleto);
        setWhatsappLink(link);
      } else {
        setWhatsappLink('');
      }
    } else {
      setWhatsappLink('');
    }
  }, [whatsappValue, countryCode]);

  // Generar URL de Instagram cuando cambie el usuario
  useEffect(() => {
    if (instagramValue) {
      if (validarUsuarioInstagram(instagramValue)) {
        const url = generarUrlInstagram(instagramValue);
        setInstagramUrl(url);
      } else {
        setInstagramUrl('');
      }
    } else {
      setInstagramUrl('');
    }
  }, [instagramValue]);

  // Generar URL de Facebook cuando cambie el usuario
  useEffect(() => {
    if (facebookValue) {
      if (validarUsuarioFacebook(facebookValue)) {
        const url = generarUrlFacebook(facebookValue);
        setFacebookUrl(url);
      } else {
        setFacebookUrl('');
      }
    } else {
      setFacebookUrl('');
    }
  }, [facebookValue]);

  const toggleDia = (dia: string) => {
    const nuevos = diasActivos.includes(dia) ? diasActivos.filter(d => d !== dia) : [...diasActivos, dia];
    setValue('dias_activos', nuevos);
  };

  // Manejador para abrir el modal de recorte
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'perfil' | 'portada') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Verificar que sea una imagen
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor selecciona un archivo de imagen válido');
      return;
    }

    // Crear URL temporal para el cropper
    const imageUrl = URL.createObjectURL(file);
    setImageToCrop(imageUrl);
    setTempFile(file);
    setCropType(type);
    setCropModalOpen(true);
  };

  // Manejador cuando se completa el recorte
  const handleCropComplete = (croppedBlob: Blob) => {
    if (!cropType || !tempFile) return;

    // Convertir el blob recortado a File con el nombre original
    const croppedFile = new File([croppedBlob], tempFile.name, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });

    // Guardar según el tipo
    if (cropType === 'perfil') {
      setFotoPerfil(croppedFile);
      // Siempre guardar/actualizar la imagen original cuando se hace un crop
      // Si ya existe una original, mantenerla; si no, guardar la actual
      if (!fotoPerfilOriginal) {
        setFotoPerfilOriginal(tempFile);
      }
      toast.success('Foto de perfil ajustada correctamente');
    } else {
      setFotoPortada(croppedFile);
      // Siempre guardar/actualizar la imagen original cuando se hace un crop
      // Si ya existe una original, mantenerla; si no, guardar la actual
      if (!fotoPortadaOriginal) {
        setFotoPortadaOriginal(tempFile);
      }
      toast.success('Foto de portada ajustada correctamente');
    }

    // Cerrar modal y limpiar
    handleCropCancel();
  };

  // Manejador para cancelar el recorte
  const handleCropCancel = () => {
    if (imageToCrop) {
      URL.revokeObjectURL(imageToCrop);
    }
    setCropModalOpen(false);
    setImageToCrop(null);
    setTempFile(null);
    setCropType(null);
  };

  // Manejador para reabrir el modal de edición con la imagen actual
  const handleReajustarImagen = (type: 'perfil' | 'portada') => {
    // Usar la imagen ORIGINAL sin recortar para permitir reposicionar libremente
    const originalFile = type === 'perfil' ? fotoPerfilOriginal : fotoPortadaOriginal;
    if (!originalFile) {
      toast.error('No se encontró la imagen original');
      return;
    }

    // Crear URL temporal para el cropper usando la imagen ORIGINAL
    const imageUrl = URL.createObjectURL(originalFile);
    setImageToCrop(imageUrl);
    setTempFile(originalFile);
    setCropType(type);
    setCropModalOpen(true);
  };

  const onSubmit = async (data: StoreFormValues) => {
    try {
      setCargando(true);
      
      // Combinar código de país con número de WhatsApp
      const whatsappCompleto = countryCode + data.whatsapp;
      const formData: Partial<TiendaFormData> = { 
        ...data, 
        whatsapp: whatsappCompleto, // Guardar número completo con código de país
      };
      
      // Convertir fotos a base64 para guardar en caché
      let fotoPerfilBase64: string | undefined;
      let fotoPortadaBase64: string | undefined;
      let fotoPerfilOriginalBase64: string | undefined;
      let fotoPortadaOriginalBase64: string | undefined;
      
      if (fotoPerfil) {
        fotoPerfilBase64 = await fileToBase64(fotoPerfil);
      }
      
      if (fotoPortada) {
        fotoPortadaBase64 = await fileToBase64(fotoPortada);
      }
      
      if (fotoPerfilOriginal) {
        fotoPerfilOriginalBase64 = await fileToBase64(fotoPerfilOriginal);
      }
      
      if (fotoPortadaOriginal) {
        fotoPortadaOriginalBase64 = await fileToBase64(fotoPortadaOriginal);
      }
      
      // Guardar en caché (NO en BD todavía)
      onboardingCache.saveTienda(
        formData, 
        fotoPerfilBase64, 
        fotoPortadaBase64,
        fotoPerfilOriginalBase64,
        fotoPortadaOriginalBase64
      );
      
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al guardar datos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg text-negro-texto">{FORM_LABELS.BASIC_INFO}</h3>
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">Nombre de la Tienda *</label>
          <input {...register('nombre')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Ej: Mi Tienda del Centro" />
          {errors.nombre && <p className="text-red-600 text-sm mt-1">{errors.nombre.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">{FORM_LABELS.DESCRIPTION} *</label>
          <textarea {...register('descripcion')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" rows={3} placeholder="Describe tu Tienda..." />
          {errors.descripcion && <p className="text-red-600 text-sm mt-1">{errors.descripcion.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">{FORM_LABELS.CATEGORY} *</label>
          <select {...register('categoria')} className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario">
            <option value="">Selecciona una {FORM_LABELS.CATEGORY.toLowerCase()}</option>
            {CATEGORIAS.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
          </select>
          {errors.categoria && <p className="text-red-600 text-sm mt-1">{errors.categoria.message}</p>}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg text-negro-texto">Contacto</h3>
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">{FORM_LABELS.PHONE} *</label>
          <input {...register('telefono')} type="tel" className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="+57 300 123 4567" />
          {errors.telefono && <p className="text-red-600 text-sm mt-1">{errors.telefono.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">Email *</label>
          <input {...register('email')} type="email" className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" placeholder="Tienda@ejemplo.com" />
          {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
        </div>
        
        {/* Campo de WhatsApp con formato novedoso */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <label className="block text-sm font-medium text-negro-texto">
              WhatsApp para ventas * 
              <span className="text-xs text-negro-texto opacity-60 ml-1">(Principal canal de contacto)</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onMouseEnter={() => setShowWhatsappTooltip(true)}
                onMouseLeave={() => setShowWhatsappTooltip(false)}
                onClick={() => setShowWhatsappTooltip(!showWhatsappTooltip)}
                className="text-amarillo-secundario hover:text-amarillo-primario transition-colors"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              </button>
              {showWhatsappTooltip && (
                <div className="absolute z-10 left-0 top-full mt-1 w-72 p-3 bg-white border-2 border-amarillo-secundario rounded-lg shadow-lg">
                  <div className="space-y-2">
                    <p className="text-xs text-negro-texto opacity-70 flex items-start gap-1">
                      <svg className="w-4 h-4 text-amarillo-secundario flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Los clientes te contactarán por WhatsApp para realizar sus compras</span>
                    </p>
                    <p className="text-xs text-green-600 flex items-start gap-1">
                      <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Selecciona el código de país {COUNTRY_CODES.find(c => c.code === countryCode)?.flag} e ingresa solo tu número local</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {/* Selector de código de país */}
            <div className="relative w-32">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full pl-3 pr-8 py-2 border-2 border-gris-borde rounded-lg appearance-none cursor-pointer focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario bg-white"
              >
                {COUNTRY_CODES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} +{country.code}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            
            {/* Input de número */}
            <div className="relative flex-1">
              {!whatsappValue && (
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </div>
              )}
              <input 
                {...register('whatsapp')} 
                type="tel" 
                className={`w-full ${!whatsappValue ? 'pl-10' : 'pl-3'} pr-3 py-2 border-2 border-gris-borde rounded-lg focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario`}
                placeholder="300 123 4567" 
              />
            </div>
          </div>
          {errors.whatsapp && <p className="text-red-600 text-sm mt-1">{errors.whatsapp.message}</p>}
          
          {/* Previsualización del enlace de WhatsApp */}
          {whatsappLink && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs font-medium text-green-800 mb-1">Enlace generado correctamente:</p>
              <a 
                href={whatsappLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-green-600 hover:text-green-700 underline break-all flex items-center gap-1"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                {whatsappLink}
              </a>
              <p className="text-xs text-green-700 mt-1">Prueba el enlace para verificar que funciona correctamente</p>
            </div>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">Instagram (opcional)</label>
          <p className="text-xs text-negro-texto opacity-60 mb-2">Ingresa solo tu nombre de usuario (sin @)</p>
          <input 
            {...register('instagram')} 
            className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" 
            placeholder="miTienda" 
          />
          {instagramUrl && (
            <div className="mt-2 p-2 bg-amarillo-primario bg-opacity-30 border-2 border-amarillo-secundario rounded">
              <p className="text-xs text-negro-texto font-medium mb-1">Vista previa:</p>
              <a 
                href={instagramUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-amarillo-secundario hover:underline break-all font-medium"
              >
                {instagramUrl}
              </a>
              <p className="text-xs text-negro-texto opacity-70 mt-1">Prueba el enlace para verificar que funciona correctamente</p>
            </div>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">Facebook (opcional)</label>
          <p className="text-xs text-negro-texto opacity-60 mb-2">Ingresa tu nombre de usuario o página</p>
          <input 
            {...register('facebook')} 
            className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" 
            placeholder="miTienda" 
          />
          {facebookUrl && (
            <div className="mt-2 p-2 bg-amarillo-primario bg-opacity-30 border-2 border-amarillo-secundario rounded">
              <p className="text-xs text-negro-texto font-medium mb-1">Vista previa:</p>
              <a 
                href={facebookUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-amarillo-secundario hover:underline break-all font-medium"
              >
                {facebookUrl}
              </a>
              <p className="text-xs text-negro-texto opacity-70 mt-1">Prueba el enlace para verificar que funciona correctamente</p>
            </div>
          )}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg text-negro-texto">{FORM_LABELS.LOCATION_HOURS}</h3>
        
        {/* Dirección física */}
        <div>
          <label className="block text-sm font-medium mb-1 text-negro-texto">{FORM_LABELS.PHYSICAL_ADDRESS} (opcional)</label>
          <input 
            {...register('direccion_fisica')} 
            className="w-full p-2 border-2 border-gris-borde rounded focus:ring-2 focus:ring-amarillo-secundario focus:border-amarillo-secundario" 
            placeholder="Calle 123 #45-67" 
          />
        </div>

        {/* Selector de ubicación en el mapa */}
        <div>
          <label className="block text-sm font-medium mb-2 text-negro-texto">{FORM_LABELS.LOCATION_HOURS.split(' y ')[0]} en el mapa (opcional)</label>
          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            className="w-full p-3 border-2 border-dashed border-gris-borde rounded-lg hover:border-amarillo-secundario transition-colors flex items-center justify-center gap-2 text-negro-texto hover:text-amarillo-secundario"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {showMap ? 'Ocultar mapa' : `Seleccionar ${FORM_LABELS.LOCATION_HOURS.split(' y ')[0].toLowerCase()} en el mapa`}
          </button>
          
          {showMap && (
            <MapSelector
              position={mapPosition}
              setPosition={setMapPosition}
              defaultCenter={DEFAULT_COORDS}
            />
          )}
        </div>

        {/* Selector de horarios */}
        <div>
          <label className="block text-sm font-medium mb-2">Horarios de atención (opcional)</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Hora de apertura</label>
              <select
                {...register('hora_apertura')}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar</option>
                {OPCIONES_HORAS.map(hora => (
                  <option key={`apertura-${hora}`} value={hora}>{hora}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Hora de cierre</label>
              <select
                {...register('hora_cierre')}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar</option>
                {OPCIONES_HORAS.map(hora => (
                  <option key={`cierre-${hora}`} value={hora}>{hora}</option>
                ))}
              </select>
            </div>
          </div>
          {horaApertura && horaCierre && (
            <p className="text-sm text-gray-600 mt-2">
              ? Horario: {horaApertura} - {horaCierre}
            </p>
          )}
        </div>

        {/* Días activos */}
        <div>
          <label className="block text-sm font-medium mb-1">Días activos *</label>
          <div className="grid grid-cols-2 gap-2">
            {DIAS_SEMANA.map(dia => (
              <button 
                key={dia.value} 
                type="button" 
                onClick={() => toggleDia(dia.value)} 
                className={'p-2 rounded border transition-colors ' + (diasActivos.includes(dia.value) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400')}
              >
                {dia.label}
              </button>
            ))}
          </div>
          {errors.dias_activos && <p className="text-red-600 text-sm mt-1">{errors.dias_activos.message}</p>}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">{FORM_LABELS.IMAGES} (opcional)</h3>
        
        {/* Foto de perfil */}
        <div>
          <label className="block text-sm font-medium mb-2">Foto de perfil</label>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer">
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => handleImageSelect(e, 'perfil')} 
                className="hidden" 
              />
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-negro-texto text-white rounded-full hover:bg-opacity-90 transition-all font-medium text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Elegir archivo
              </span>
            </label>
            
            {/* Icono de información con tooltip */}
            <div className="group relative">
              <svg className="w-5 h-5 text-gray-400 hover:text-amarillo-secundario cursor-help transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-64 p-3 bg-gray-800 text-white text-xs rounded-lg shadow-lg z-10">
                <p className="font-medium mb-1">Recomendaciones:</p>
                <p>• Tamaño: 400x400px</p>
                <p>• Podrás ajustar el recorte después</p>
                <div className="absolute left-4 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
              </div>
            </div>
            
            {/* Indicador de imagen cargada */}
            {fotoPerfil && (
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
          
          {/* Botones de acción cuando hay imagen */}
          {fotoPerfil && (
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={() => handleReajustarImagen('perfil')}
                className="px-4 py-2 bg-negro-texto text-white rounded-full hover:bg-opacity-90 text-sm font-medium flex items-center gap-2 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Ajustar recorte
              </button>
              <button
                type="button"
                onClick={() => {
                  setFotoPerfil(null);
                  setFotoPerfilOriginal(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 text-sm font-medium flex items-center gap-2 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Eliminar
              </button>
            </div>
          )}
        </div>
        
        {/* Foto de portada */}
        <div>
          <label className="block text-sm font-medium mb-2">Foto de portada</label>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer">
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => handleImageSelect(e, 'portada')} 
                className="hidden" 
              />
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-negro-texto text-white rounded-full hover:bg-opacity-90 transition-all font-medium text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Elegir archivo
              </span>
            </label>
            
            {/* Icono de información con tooltip */}
            <div className="group relative">
              <svg className="w-5 h-5 text-gray-400 hover:text-amarillo-secundario cursor-help transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-64 p-3 bg-gray-800 text-white text-xs rounded-lg shadow-lg z-10">
                <p className="font-medium mb-1">Recomendaciones:</p>
                <p>• Tamaño: 1200x400px</p>
                <p>• Podrás ajustar el recorte después</p>
                <div className="absolute left-4 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
              </div>
            </div>
            
            {/* Indicador de imagen cargada */}
            {fotoPortada && (
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
          
          {/* Botones de acción cuando hay imagen */}
          {fotoPortada && (
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={() => handleReajustarImagen('portada')}
                className="px-4 py-2 bg-negro-texto text-white rounded-full hover:bg-opacity-90 text-sm font-medium flex items-center gap-2 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Ajustar recorte
              </button>
              <button
                type="button"
                onClick={() => {
                  setFotoPortada(null);
                  setFotoPortadaOriginal(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 text-sm font-medium flex items-center gap-2 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Eliminar
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-3 pt-4">
        {onCancel && <button type="button" onClick={onCancel} disabled={cargando} className="flex-1 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50">Cancelar</button>}
        <button type="submit" disabled={cargando} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">{cargando ? <><Spinner size="small" />Creando...</> : 'Crear Tienda'}</button>
      </div>

      {/* Modal de recorte de imagen */}
      {cropModalOpen && imageToCrop && (
        <ImageCropModal
          image={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={cropType === 'perfil' ? 1 : 3}
          title={cropType === 'perfil' ? 'Ajustar foto de perfil' : 'Ajustar foto de portada'}
        />
      )}
    </form>
  );
}

export { StorePreview };
