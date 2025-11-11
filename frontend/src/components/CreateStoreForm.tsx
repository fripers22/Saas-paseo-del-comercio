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
    const cachedTienda = onboardingCache.getTienda();
    
    if (cachedTienda && cachedTienda.data) {
      
      // Procesar whatsapp para separar código de país del número
      const datosRestaurados = { ...cachedTienda.data };
      if (datosRestaurados.whatsapp) {
        
        // Verificar si el whatsapp tiene código de país (empieza con 57, 58, etc)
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
      // Asegurar que dias_activos siempre sea un array
      if (!datosRestaurados.dias_activos) {
        datosRestaurados.dias_activos = [];
      }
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
      
      if (cachedTienda.fotoPortada) {
        try {
          const file = base64ToFile(cachedTienda.fotoPortada, 'portada.jpg');
          setFotoPortada(file);
        } catch (error) {
        }
      } else {
      }
      
      toast.success('Datos restaurados desde la última sesión');
    } else {
    }
  }, [reset]);

  // Guardar foto de perfil en cache automáticamente cuando cambie
  useEffect(() => {
    if (fotoPerfil) {
      
      const guardarFotoPerfil = async () => {
        try {
          const fotoPerfilBase64 = await fileToBase64(fotoPerfil);
          
          const cachedData = onboardingCache.getTienda();
          
          const formData = cachedData?.data || {};
          const fotoPortadaBase64 = cachedData?.fotoPortada;
          
          onboardingCache.saveTienda(formData, fotoPerfilBase64, fotoPortadaBase64);
        } catch (error) {
        }
      };
      guardarFotoPerfil();
    }
  }, [fotoPerfil]);

  // Guardar foto de portada en cache automáticamente cuando cambie
  useEffect(() => {
    if (fotoPortada) {
      
      const guardarFotoPortada = async () => {
        try {
          const fotoPortadaBase64 = await fileToBase64(fotoPortada);
          
          const cachedData = onboardingCache.getTienda();
          
          const formData = cachedData?.data || {};
          const fotoPerfilBase64 = cachedData?.fotoPerfil;
          
          onboardingCache.saveTienda(formData, fotoPerfilBase64, fotoPortadaBase64);
        } catch (error) {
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
    <form onSubmit={handleSubmit(onSubmit)} className="onboarding-form">
      <div className="form-section">
        <h3 className="form-section-title">Información Básica</h3>
        <div className="form-group">
          <label className="form-label">Nombre de la tienda *</label>
          <input {...register('nombre')} className="form-input" placeholder="Ej: Mi Tienda del Centro" />
          {errors.nombre && <p className="form-error">{errors.nombre.message}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Descripción *</label>
          <textarea {...register('descripcion')} className="form-textarea" rows={3} placeholder="Describe tu tienda..." />
          {errors.descripcion && <p className="form-error">{errors.descripcion.message}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Categoría *</label>
          <select {...register('categoria')} className="form-select">
            <option value="">Selecciona una categoría</option>
            {CATEGORIAS.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
          </select>
          {errors.categoria && <p className="form-error">{errors.categoria.message}</p>}
        </div>
      </div>
      <div className="form-section">
        <h3 className="form-section-title">Contacto</h3>
        <div className="form-group">
          <label className="form-label">Teléfono *</label>
          <input {...register('telefono')} type="tel" className="form-input" placeholder="+57 300 123 4567" />
          {errors.telefono && <p className="form-error">{errors.telefono.message}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input {...register('email')} type="email" className="form-input" placeholder="tienda@ejemplo.com" />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
        
        {/* Campo de WhatsApp con formato novedoso */}
        <div className="form-group">
          <label className="form-label">
            WhatsApp para ventas * 
            <span className="form-help-text">(Principal canal de contacto)</span>
          </label>
          <div className="whatsapp-input-group">
            {/* Selector de código de país */}
            <div className="country-code-selector">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="form-select"
              >
                {COUNTRY_CODES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} +{country.code}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Input de número */}
            <div className="whatsapp-input-wrapper">
              <div className="input-icon">
                <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </div>
              <input 
                {...register('whatsapp')} 
                type="tel" 
                className="form-input input-with-icon" 
                placeholder="300 123 4567" 
              />
            </div>
          </div>
          <div className="form-hints">
            <p className="form-hint form-hint-info">
              <svg className="hint-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Los clientes te contactarán por WhatsApp para realizar sus compras</span>
            </p>
            <p className="form-hint form-hint-success">
              <svg className="hint-icon" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Selecciona el código de país {COUNTRY_CODES.find(c => c.code === countryCode)?.flag} e ingresa solo tu número local</span>
            </p>
          </div>
          {errors.whatsapp && <p className="form-error">{errors.whatsapp.message}</p>}
          
          {/* Previsualización del enlace de WhatsApp */}
          {whatsappLink && (
            <div className="preview-box preview-success">
              <p className="preview-title">✓ Enlace generado correctamente:</p>
              <a 
                href={whatsappLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="preview-link"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                {whatsappLink}
              </a>
              <p className="preview-hint">Prueba el enlace para verificar que funciona correctamente</p>
            </div>
          )}
        </div>
        
        <div className="form-group">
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
      <div className="form-section">
        <h3 className="form-section-title">Ubicación y Horarios</h3>
        
        {/* Dirección física */}
        <div className="form-group">
          <label className="form-label">Dirección física (opcional)</label>
          <input 
            {...register('direccion_fisica')} 
            className="form-input" 
            placeholder="Calle 123 #45-67" 
          />
        </div>

        {/* Selector de ubicación en el mapa */}
        <div className="form-group">
          <label className="form-label">Ubicación en el mapa (opcional)</label>
          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            className="map-selector-button"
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
        <div className="form-group">
          <label className="form-label">Horarios de atención (opcional)</label>
          <div className="form-grid-2">
            <div>
              <label className="form-label-sm">Hora de apertura</label>
              <select
                {...register('hora_apertura')}
                className="form-select"
              >
                <option value="">Seleccionar</option>
                {OPCIONES_HORAS.map(hora => (
                  <option key={`apertura-${hora}`} value={hora}>{hora}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label-sm">Hora de cierre</label>
              <select
                {...register('hora_cierre')}
                className="form-select"
              >
                <option value="">Seleccionar</option>
                {OPCIONES_HORAS.map(hora => (
                  <option key={`cierre-${hora}`} value={hora}>{hora}</option>
                ))}
              </select>
            </div>
          </div>
          {horaApertura && horaCierre && (
            <p className="form-hint form-hint-success">
              🕐 Horario: {horaApertura} - {horaCierre}
            </p>
          )}
        </div>

        {/* Días activos */}
        <div className="form-group">
          <label className="form-label">Días activos *</label>
          <div className="days-toggle-grid">
            {DIAS_SEMANA.map(dia => (
              <button 
                key={dia.value} 
                type="button" 
                onClick={() => toggleDia(dia.value)} 
                className={`day-toggle ${diasActivos.includes(dia.value) ? 'active' : ''}`}
              >
                {dia.label}
              </button>
            ))}
          </div>
          {errors.dias_activos && <p className="form-error">{errors.dias_activos.message}</p>}
        </div>
      </div>
      <div className="form-section">
        <h3 className="form-section-title">Imágenes (opcional)</h3>
        <div className="form-group">
          <label className="form-label">Foto de perfil</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setFotoPerfil(e.target.files?.[0] || null)} 
            className="form-file-input" 
          />
          <p className="form-hint">Recomendado: 400x400px (Cuadrada)</p>
          {fotoPerfil && (
            <div className="file-preview-perfil">
              <div className="preview-perfil-image-container">
                <img 
                  src={URL.createObjectURL(fotoPerfil)} 
                  alt="Foto de perfil" 
                  className="preview-perfil-image"
                />
              </div>
              <div className="preview-perfil-info">
                <p className="preview-perfil-title">✓ Foto de perfil cargada</p>
                <p className="preview-perfil-size">{fotoPerfil.name} ({(fotoPerfil.size / 1024).toFixed(1)} KB)</p>
                <button
                  type="button"
                  onClick={() => setFotoPerfil(null)}
                  className="preview-perfil-delete"
                >
                  Eliminar foto
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">Foto de portada</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setFotoPortada(e.target.files?.[0] || null)} 
            className="form-file-input" 
          />
          <p className="form-hint">Recomendado: 1200x400px (Rectangular)</p>
          {fotoPortada && (
            <div className="file-preview-portada">
              <div className="preview-portada-image-container">
                <img 
                  src={URL.createObjectURL(fotoPortada)} 
                  alt="Foto de portada" 
                  className="preview-portada-image"
                />
              </div>
              <div className="preview-portada-info">
                <div className="preview-portada-details">
                  <p className="preview-portada-title">✓ Foto de portada cargada</p>
                  <p className="preview-portada-size">{fotoPortada.name} ({(fotoPortada.size / 1024).toFixed(1)} KB)</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFotoPortada(null)}
                  className="preview-portada-delete"
                >
                  Eliminar foto
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="form-actions">
        {onCancel && <button type="button" onClick={onCancel} disabled={cargando} className="btn btn-secondary">Cancelar</button>}
        <button type="submit" disabled={cargando} className="btn btn-primary">
          {cargando ? (
            <>
              <Spinner size="small" />
              <span>Creando...</span>
            </>
          ) : (
            'Crear Tienda'
          )}
        </button>
      </div>
    </form>
  );
}
