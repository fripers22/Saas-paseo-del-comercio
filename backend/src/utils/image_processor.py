"""
Procesador de imágenes para optimización y compresión
Soporta: JPG, JPEG, PNG, WebP, GIF, BMP, TIFF, ICO
Convierte automáticamente a WebP para mejor compresión
"""

from PIL import Image
import os
import io
from typing import Tuple, Optional


# Configuración de formatos soportados y sus parámetros de compresión
FORMATOS_SOPORTADOS = {
    'jpg': {'quality': 85, 'optimize': True, 'format': 'JPEG'},
    'jpeg': {'quality': 85, 'optimize': True, 'format': 'JPEG'},
    'png': {'optimize': True, 'format': 'PNG'},
    'webp': {'quality': 85, 'method': 6, 'format': 'WEBP'},
    'gif': {'optimize': True, 'format': 'GIF'},
    'bmp': {'quality': 85, 'format': 'JPEG'},
    'tiff': {'quality': 85, 'format': 'JPEG'},
    'tif': {'quality': 85, 'format': 'JPEG'},
    'ico': {'format': 'PNG'},
}

# Especificaciones por tipo de imagen
SPECS_IMAGEN = {
    'perfil_tienda': {
        'tamaño': (400, 400),
        'peso_maximo': 150_000,  # 150KB
        'calidad': 85,
        'crop': True,  # Recortar para hacer cuadrado
    },
    'portada_tienda': {
        'tamaño': (1200, 400),
        'peso_maximo': 250_000,  # 250KB
        'calidad': 82,
        'crop': False,
    },
    'producto': {
        'tamaño': (800, 800),
        'peso_maximo': 200_000,  # 200KB por imagen
        'calidad': 85,
        'crop': False,
    },
}


def validar_formato_imagen(filename: str) -> bool:
    """Valida si el archivo es una imagen soportada"""
    if not filename:
        return False
    
    extension = filename.lower().rsplit('.', 1)[-1] if '.' in filename else ''
    return extension in FORMATOS_SOPORTADOS


def detectar_formato(file_obj) -> Optional[str]:
    """Detecta el formato de una imagen desde un objeto file"""
    try:
        file_obj.seek(0)
        img = Image.open(file_obj)
        formato = img.format.lower() if img.format else None
        file_obj.seek(0)
        return formato
    except Exception as e:
        print(f"Error detectando formato: {e}")
        return None


def redimensionar_imagen(img: Image.Image, tamaño: Tuple[int, int], crop: bool = False) -> Image.Image:
    """
    Redimensiona una imagen manteniendo aspect ratio o haciendo crop
    """
    if crop:
        # Crop al centro para hacer cuadrado
        width, height = img.size
        target_width, target_height = tamaño
        
        # Calcular el ratio para cubrir el área objetivo
        ratio = max(target_width / width, target_height / height)
        new_size = (int(width * ratio), int(height * ratio))
        
        # Redimensionar primero
        img = img.resize(new_size, Image.Resampling.LANCZOS)
        
        # Crop al centro
        width, height = img.size
        left = (width - target_width) / 2
        top = (height - target_height) / 2
        right = left + target_width
        bottom = top + target_height
        
        return img.crop((left, top, right, bottom))
    else:
        # Redimensionar manteniendo aspect ratio
        img.thumbnail(tamaño, Image.Resampling.LANCZOS)
        return img


def comprimir_imagen_adaptativa(img: Image.Image, formato: str, peso_objetivo: int, calidad_inicial: int = 85) -> bytes:
    """
    Comprime iterativamente hasta alcanzar el peso objetivo
    sin perder demasiada calidad (mínimo 50%)
    """
    calidad = calidad_inicial
    
    while calidad >= 50:
        buffer = io.BytesIO()
        
        if formato == 'WEBP':
            img.save(buffer, format='WEBP', quality=calidad, method=6)
        elif formato == 'PNG':
            img.save(buffer, format='PNG', optimize=True)
        elif formato == 'GIF':
            img.save(buffer, format='GIF', optimize=True)
        else:
            img.save(buffer, format='JPEG', quality=calidad, optimize=True)
        
        buffer.seek(0)
        imagen_bytes = buffer.getvalue()
        
        if len(imagen_bytes) <= peso_objetivo or formato in ['PNG', 'GIF']:
            return imagen_bytes
        
        calidad -= 5
    
    # Si aún es muy pesado, reducir dimensiones
    new_width = int(img.width * 0.9)
    new_height = int(img.height * 0.9)
    img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    buffer = io.BytesIO()
    if formato == 'WEBP':
        img.save(buffer, format='WEBP', quality=50, method=6)
    else:
        img.save(buffer, format='JPEG', quality=50, optimize=True)
    
    return buffer.getvalue()


def procesar_imagen(file_obj, tipo_imagen: str, convertir_webp: bool = True) -> Tuple[bytes, str]:
    """
    Procesa una imagen: redimensiona, comprime y opcionalmente convierte a WebP
    
    Args:
        file_obj: Objeto file de la imagen
        tipo_imagen: 'perfil_tienda', 'portada_tienda' o 'producto'
        convertir_webp: Si True, convierte a WebP para mejor compresión
    
    Returns:
        Tuple[bytes, str]: (imagen_bytes, extension)
    """
    if tipo_imagen not in SPECS_IMAGEN:
        raise ValueError(f"Tipo de imagen inválido: {tipo_imagen}")
    
    specs = SPECS_IMAGEN[tipo_imagen]
    
    try:
        # Abrir imagen
        file_obj.seek(0)
        img = Image.open(file_obj)
        
        # Convertir a RGB si es necesario (para WebP/JPEG)
        if img.mode in ('RGBA', 'LA', 'P'):
            # Si tiene transparencia y no vamos a convertir a WebP, mantener PNG
            if img.mode == 'RGBA' and not convertir_webp:
                formato_salida = 'PNG'
            else:
                # Crear fondo blanco para transparencias
                background = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'RGBA':
                    background.paste(img, mask=img.split()[3])
                else:
                    background.paste(img)
                img = background
                formato_salida = 'WEBP' if convertir_webp else 'JPEG'
        else:
            if img.mode != 'RGB':
                img = img.convert('RGB')
            formato_salida = 'WEBP' if convertir_webp else 'JPEG'
        
        # Redimensionar
        img = redimensionar_imagen(img, specs['tamaño'], specs.get('crop', False))
        
        # Comprimir adaptativamente
        imagen_bytes = comprimir_imagen_adaptativa(
            img,
            formato_salida,
            specs['peso_maximo'],
            specs['calidad']
        )
        
        # Determinar extensión
        if formato_salida == 'WEBP':
            extension = 'webp'
        elif formato_salida == 'PNG':
            extension = 'png'
        else:
            extension = 'jpg'
        
        return imagen_bytes, extension
        
    except Exception as e:
        print(f"Error procesando imagen: {e}")
        raise


def guardar_imagen_optimizada(file_obj, tipo_imagen: str, ruta_destino: str, nombre_archivo: str) -> str:
    """
    Procesa y guarda una imagen optimizada
    
    Args:
        file_obj: Objeto file de la imagen
        tipo_imagen: 'perfil_tienda', 'portada_tienda' o 'producto'
        ruta_destino: Carpeta donde guardar
        nombre_archivo: Nombre base del archivo (sin extensión)
    
    Returns:
        str: Ruta relativa del archivo guardado
    """
    # Crear directorio si no existe
    os.makedirs(ruta_destino, exist_ok=True)
    
    # Procesar imagen
    imagen_bytes, extension = procesar_imagen(file_obj, tipo_imagen)
    
    # Construir ruta completa
    nombre_completo = f"{nombre_archivo}.{extension}"
    ruta_completa = os.path.join(ruta_destino, nombre_completo)
    
    # Guardar
    with open(ruta_completa, 'wb') as f:
        f.write(imagen_bytes)
    
    return ruta_completa


def generar_thumbnail(file_obj, tamaño: Tuple[int, int] = (150, 150)) -> bytes:
    """
    Genera un thumbnail pequeño de una imagen
    """
    try:
        file_obj.seek(0)
        img = Image.open(file_obj)
        
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        img.thumbnail(tamaño, Image.Resampling.LANCZOS)
        
        buffer = io.BytesIO()
        img.save(buffer, format='WEBP', quality=75)
        
        return buffer.getvalue()
    except Exception as e:
        print(f"Error generando thumbnail: {e}")
        raise
