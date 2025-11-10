import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { toast } from './ui/Toast';
import { Spinner } from './ui/Spinner';
import { MapSelector } from './MapSelector';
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
import type { TiendaFormData } from '../types';

const storeSchema = z.object({
  nombre: z.string().min(3, 'Mínimo 3 caracteres').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().min(10, 'Mínimo 10 caracteres').max(500, 'Máximo 500 caracteres'),
  categoria: z.enum(['local', 'online', 'servicios', 'restaurante', 'belleza', 'automotriz', 'ropa', 'tecnologia', 'hogar', 'salud']),
  telefono: z.string().min(7, 'Teléfono inválido'),
  email: z.string().email('Email inválido'),
  whatsapp: z.string()
    .min(7, 'Mínimo 7 dígitos')
    .refine(
      (val) => {
        const limpio = val.replace(/\D/g, '');
        return limpio.length >= 7 && limpio.length <= 12;
      },
      { message: 'Ingresa solo el número sin código de país. Ejemplo: 3001234567' }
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

// Generar opciones de horas (cada 30 minutos)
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

// Códigos de país con banderas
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

export default function FormularioCrearTienda({ onSuccess, onCancel }: CreateStoreFormProps) {
  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);
  const [fotoPortada, setFotoPortada] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const [mapPosition, setMapPosition] = useState<[number, number] | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [countryCode, setCountryCode] = useState('57'); // Colombia por defecto
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  
  // Coordenadas por defecto (Bucaramanga, Santander)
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
  
  // Estado para el enlace de WhatsApp
  const [whatsappLink, setWhatsappLink] = useState<string>('');

  // Cargar datos del caché al montar el componente
  useEffect(() => {
    console.log('🔄 [CreateStoreForm] Cargando datos desde caché...');
    const cachedTienda = onboardingCache.getTienda();
    
    if (cachedTienda && cachedTienda.data) {
      console.log('📥 [CreateStoreForm] Datos de tienda encontrados en caché', cachedTienda.data);
      
      // Procesar whatsapp para separar código de país del número
      const datosRestaurados = { ...cachedTienda.data };
      if (datosRestaurados.whatsapp) {
        console.log('📞 [CreateStoreForm] WhatsApp original en cache:', datosRestaurados.whatsapp);
        
        // Verificar si el whatsapp tiene código de país (empieza con 57, 58, etc)
        const codigosPosibles = COUNTRY_CODES.map(c => c.code);
        let numeroSinCodigo = datosRestaurados.whatsapp;
        
        for (const codigo of codigosPosibles) {
          if (datosRestaurados.whatsapp.startsWith(codigo)) {
            numeroSinCodigo = datosRestaurados.whatsapp.slice(codigo.length);
            setCountryCode(codigo);
            console.log(`📞 [CreateStoreForm] Código de país detectado: ${codigo}, número: ${numeroSinCodigo}`);
            break;
          }
        }
        
        datosRestaurados.whatsapp = numeroSinCodigo;
        console.log('📞 [CreateStoreForm] WhatsApp procesado:', numeroSinCodigo);
      }
      
      // Restaurar datos del formulario
      reset(datosRestaurados as StoreFormValues);
      
      // Restaurar posición del mapa si existe
      if (cachedTienda.data.latitud && cachedTienda.data.longitud) {
        setMapPosition([cachedTienda.data.latitud, cachedTienda.data.longitud]);
      }
      
      // Restaurar fotos si existen (convertir de base64 a File)
      if (cachedTienda.fotoPerfil) {
        console.log('🖼️ [CreateStoreForm] Restaurando foto de perfil desde cache...');
        console.log('🖼️ [CreateStoreForm] Tamaño base64:', cachedTienda.fotoPerfil.length, 'caracteres');
        try {
          const file = base64ToFile(cachedTienda.fotoPerfil, 'perfil.jpg');
          console.log('🖼️ [CreateStoreForm] File creado:', file.name, file.size, 'bytes');
          setFotoPerfil(file);
          console.log('✅ [CreateStoreForm] Foto de perfil restaurada exitosamente');
        } catch (error) {
          console.error('❌ [CreateStoreForm] Error restaurando foto de perfil:', error);
        }
      } else {
        console.log('ℹ️ [CreateStoreForm] No hay foto de perfil en cache');
      }
      
      if (cachedTienda.fotoPortada) {
        console.log('🖼️ [CreateStoreForm] Restaurando foto de portada desde cache...');
        console.log('🖼️ [CreateStoreForm] Tamaño base64:', cachedTienda.fotoPortada.length, 'caracteres');
        try {
          const file = base64ToFile(cachedTienda.fotoPortada, 'portada.jpg');
          console.log('🖼️ [CreateStoreForm] File creado:', file.name, file.size, 'bytes');
          setFotoPortada(file);
          console.log('✅ [CreateStoreForm] Foto de portada restaurada exitosamente');
        } catch (error) {
          console.error('❌ [CreateStoreForm] Error restaurando foto de portada:', error);
        }
      } else {
        console.log('ℹ️ [CreateStoreForm] No hay foto de portada en cache');
      }
      
      toast.success('Datos restaurados desde la última sesión');
    } else {
      console.log('ℹ️ [CreateStoreForm] No hay datos en caché');
    }
  }, [reset]);

  // Guardar foto de perfil en cache automáticamente cuando cambie
  useEffect(() => {
    if (fotoPerfil) {
      console.log('🔄 [CreateStoreForm] Detectado cambio en fotoPerfil, iniciando auto-guardado...');
      console.log('🔄 [CreateStoreForm] Archivo:', fotoPerfil.name, fotoPerfil.size, 'bytes', fotoPerfil.type);
      
      const guardarFotoPerfil = async () => {
        try {
          console.log('📤 [CreateStoreForm] Convirtiendo foto de perfil a base64...');
          const fotoPerfilBase64 = await fileToBase64(fotoPerfil);
          console.log('📤 [CreateStoreForm] Base64 generado:', fotoPerfilBase64.length, 'caracteres');
          
          const cachedData = onboardingCache.getTienda();
          console.log('📦 [CreateStoreForm] Datos actuales en cache:', cachedData);
          
          const formData = cachedData?.data || {};
          const fotoPortadaBase64 = cachedData?.fotoPortada;
          
          console.log('💾 [CreateStoreForm] Guardando en cache - Perfil:', fotoPerfilBase64.length, 'chars, Portada:', fotoPortadaBase64?.length || 0, 'chars');
          onboardingCache.saveTienda(formData, fotoPerfilBase64, fotoPortadaBase64);
          console.log('✅ [CreateStoreForm] Foto de perfil guardada automáticamente en caché');
        } catch (error) {
          console.error('❌ [CreateStoreForm] Error guardando foto de perfil:', error);
        }
      };
      guardarFotoPerfil();
    }
  }, [fotoPerfil]);

  // Guardar foto de portada en cache automáticamente cuando cambie
  useEffect(() => {
    if (fotoPortada) {
      console.log('🔄 [CreateStoreForm] Detectado cambio en fotoPortada, iniciando auto-guardado...');
      console.log('🔄 [CreateStoreForm] Archivo:', fotoPortada.name, fotoPortada.size, 'bytes', fotoPortada.type);
      
      const guardarFotoPortada = async () => {
        try {
          console.log('📤 [CreateStoreForm] Convirtiendo foto de portada a base64...');
          const fotoPortadaBase64 = await fileToBase64(fotoPortada);
          console.log('📤 [CreateStoreForm] Base64 generado:', fotoPortadaBase64.length, 'caracteres');
          
          const cachedData = onboardingCache.getTienda();
          console.log('📦 [CreateStoreForm] Datos actuales en cache:', cachedData);
          
          const formData = cachedData?.data || {};
          const fotoPerfilBase64 = cachedData?.fotoPerfil;
          
          console.log('💾 [CreateStoreForm] Guardando en cache - Perfil:', fotoPerfilBase64?.length || 0, 'chars, Portada:', fotoPortadaBase64.length, 'chars');
          onboardingCache.saveTienda(formData, fotoPerfilBase64, fotoPortadaBase64);
          console.log('✅ [CreateStoreForm] Foto de portada guardada automáticamente en caché');
        } catch (error) {
          console.error('❌ [CreateStoreForm] Error guardando foto de portada:', error);
        }
      };
      guardarFotoPortada();
    }
  }, [fotoPortada]);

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
      
      if (fotoPerfil) {
        fotoPerfilBase64 = await fileToBase64(fotoPerfil);
      }
      
      if (fotoPortada) {
        fotoPortadaBase64 = await fileToBase64(fotoPortada);
      }
      
      // Guardar en caché (NO en BD todavía)
      onboardingCache.saveTienda(formData, fotoPerfilBase64, fotoPortadaBase64);
      
      console.log('✅ [CreateStoreForm] Datos guardados en caché');
      toast.success('¡Datos de tienda guardados! Continúa con el producto');
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('❌ [CreateStoreForm] Error:', error);
      toast.error(error instanceof Error ? error.message : 'Error al guardar datos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Información Básica</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Nombre de la tienda *</label>
          <input {...register('nombre')} className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" placeholder="Ej: Mi Tienda del Centro" />
          {errors.nombre && <p className="text-red-600 text-sm mt-1">{errors.nombre.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Descripción *</label>
          <textarea {...register('descripcion')} className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" rows={3} placeholder="Describe tu tienda..." />
          {errors.descripcion && <p className="text-red-600 text-sm mt-1">{errors.descripcion.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoría *</label>
          <select {...register('categoria')} className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500">
            <option value="">Selecciona una categoría</option>
            {CATEGORIAS.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
          </select>
          {errors.categoria && <p className="text-red-600 text-sm mt-1">{errors.categoria.message}</p>}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Contacto</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Teléfono *</label>
          <input {...register('telefono')} type="tel" className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" placeholder="+57 300 123 4567" />
          {errors.telefono && <p className="text-red-600 text-sm mt-1">{errors.telefono.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input {...register('email')} type="email" className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" placeholder="tienda@ejemplo.com" />
          {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
        </div>
        
        {/* Campo de WhatsApp con formato novedoso */}
        <div>
          <label className="block text-sm font-medium mb-2">
            WhatsApp para ventas * 
            <span className="text-xs text-gray-500 ml-1">(Principal canal de contacto)</span>
          </label>
          <div className="flex gap-2">
            {/* Selector de código de país */}
            <div className="relative w-32">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full pl-3 pr-8 py-2 border rounded-lg appearance-none cursor-pointer focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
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
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </div>
              <input 
                {...register('whatsapp')} 
                type="tel" 
                className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500" 
                placeholder="300 123 4567" 
              />
            </div>
          </div>
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-500 flex items-start gap-1">
              <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          {errors.whatsapp && <p className="text-red-600 text-sm mt-1">{errors.whatsapp.message}</p>}
          
          {/* Previsualización del enlace de WhatsApp */}
          {whatsappLink && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs font-medium text-green-800 mb-1">✅ Enlace generado correctamente:</p>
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
          <label className="block text-sm font-medium mb-1">Instagram (opcional)</label>
          <p className="text-xs text-gray-500 mb-2">Ingresa solo tu nombre de usuario (sin @)</p>
          <input 
            {...register('instagram')} 
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" 
            placeholder="mitienda" 
          />
          {instagramUrl && (
            <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded">
              <p className="text-xs text-purple-800 font-medium mb-1">Vista previa:</p>
              <a 
                href={instagramUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-purple-600 hover:underline break-all"
              >
                {instagramUrl}
              </a>
              <p className="text-xs text-purple-700 mt-1">Prueba el enlace para verificar que funciona correctamente</p>
            </div>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Facebook (opcional)</label>
          <p className="text-xs text-gray-500 mb-2">Ingresa tu nombre de usuario o página</p>
          <input 
            {...register('facebook')} 
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" 
            placeholder="mitienda" 
          />
          {facebookUrl && (
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
              <p className="text-xs text-blue-800 font-medium mb-1">Vista previa:</p>
              <a 
                href={facebookUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-blue-600 hover:underline break-all"
              >
                {facebookUrl}
              </a>
              <p className="text-xs text-blue-700 mt-1">Prueba el enlace para verificar que funciona correctamente</p>
            </div>
          )}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Ubicación y Horarios</h3>
        
        {/* Dirección física */}
        <div>
          <label className="block text-sm font-medium mb-1">Dirección física (opcional)</label>
          <input 
            {...register('direccion_fisica')} 
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" 
            placeholder="Calle 123 #45-67" 
          />
        </div>

        {/* Selector de ubicación en el mapa */}
        <div>
          <label className="block text-sm font-medium mb-2">Ubicación en el mapa (opcional)</label>
          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-blue-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {showMap ? 'Ocultar mapa' : 'Seleccionar ubicación en el mapa'}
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
              ⏰ Horario: {horaApertura} - {horaCierre}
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
        <h3 className="font-semibold text-lg">Imágenes (opcional)</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Foto de perfil</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setFotoPerfil(e.target.files?.[0] || null)} 
            className="w-full p-2 border rounded" 
          />
          <p className="text-xs text-gray-500 mt-1">Recomendado: 400x400px</p>
          {fotoPerfil && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-medium text-green-800">Imagen cargada</p>
                <p className="text-xs text-green-600">{fotoPerfil.name} ({(fotoPerfil.size / 1024).toFixed(1)} KB)</p>
              </div>
              <button
                type="button"
                onClick={() => setFotoPerfil(null)}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Eliminar
              </button>
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Foto de portada</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setFotoPortada(e.target.files?.[0] || null)} 
            className="w-full p-2 border rounded" 
          />
          <p className="text-xs text-gray-500 mt-1">Recomendado: 1200x400px</p>
          {fotoPortada && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-medium text-green-800">Imagen cargada</p>
                <p className="text-xs text-green-600">{fotoPortada.name} ({(fotoPortada.size / 1024).toFixed(1)} KB)</p>
              </div>
              <button
                type="button"
                onClick={() => setFotoPortada(null)}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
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
    </form>
  );
}
