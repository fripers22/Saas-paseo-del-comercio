"""
Controller para gestión del onboarding de usuarios
"""

from src import db
from ..models.onboarding_model import OnboardingStatus
from ..models.store_model import Tienda
from ..models.product_model import Producto
from datetime import datetime
import base64
import io
from werkzeug.datastructures import FileStorage


def obtener_o_crear_estado_onboarding(usuario_id: int):
    """
    Obtiene el estado de onboarding de un usuario
    Si no existe, lo crea
    
    Returns:
        OnboardingStatus: Estado del onboarding
    """
    try:
        estado = OnboardingStatus.query.filter_by(usuario_id=usuario_id).first()
        
        if not estado:
            # Crear nuevo estado
            estado = OnboardingStatus()
            estado.usuario_id = usuario_id
            db.session.add(estado)
            db.session.commit()
        
        return estado
        
    except Exception as e:
        print(f"Error obtener estado onboarding: {e}")
        db.session.rollback()
        return None


def verificar_estado_onboarding(usuario_id: int):
    """
    Verifica el estado real del onboarding basándose en datos reales
    Actualiza automáticamente si detecta cambios
    
    Returns:
        dict: Estado del onboarding con flags actualizados
    """
    try:
        estado = obtener_o_crear_estado_onboarding(usuario_id)
        if not estado:
            print(f"⚠️ [Onboarding] No se pudo obtener/crear estado para usuario {usuario_id}")
            return None
        
        # Verificar si tiene tienda creada
        tienda_existe = Tienda.query.filter_by(usuario_id=usuario_id).first() is not None
        
        # Verificar si tiene productos creados
        productos_existen = False
        if tienda_existe:
            tienda = Tienda.query.filter_by(usuario_id=usuario_id).first()
            productos_count = Producto.query.filter_by(tienda_id=tienda.tienda_id).count()
            productos_existen = productos_count > 0
        
        print(f"🔍 [Onboarding] Usuario {usuario_id}: tienda={tienda_existe}, productos={productos_existen}")
        
        # Actualizar estado si hay diferencias
        cambios = False
        if estado.tienda_creada != tienda_existe:
            estado.tienda_creada = tienda_existe
            cambios = True
            print(f"✏️ [Onboarding] Actualizando tienda_creada a {tienda_existe}")
        
        if estado.productos_creados != productos_existen:
            estado.productos_creados = productos_existen
            cambios = True
            print(f"✏️ [Onboarding] Actualizando productos_creados a {productos_existen}")
        
        # Verificar si se completó el onboarding
        completado = tienda_existe and productos_existen
        if estado.onboarding_completado != completado:
            estado.onboarding_completado = completado
            if completado and not estado.fecha_completado:
                estado.fecha_completado = datetime.utcnow()
            cambios = True
            print(f"✏️ [Onboarding] Actualizando onboarding_completado a {completado}")
        
        if cambios:
            db.session.commit()
            print(f"💾 [Onboarding] Cambios guardados para usuario {usuario_id}")
        
        resultado = estado.to_dict()
        print(f"📤 [Onboarding] Retornando estado: {resultado}")
        return resultado
        
    except Exception as e:
        print(f"❌ [Onboarding] Error verificar estado onboarding: {e}")
        db.session.rollback()
        return None


def marcar_tienda_creada(usuario_id: int):
    """Marca que el usuario creó su tienda"""
    try:
        estado = obtener_o_crear_estado_onboarding(usuario_id)
        if not estado:
            return False
        
        estado.tienda_creada = True
        
        # Verificar si completó onboarding
        if estado.productos_creados:
            estado.onboarding_completado = True
            if not estado.fecha_completado:
                estado.fecha_completado = datetime.utcnow()
        
        db.session.commit()
        return True
        
    except Exception as e:
        print(f"Error marcar tienda creada: {e}")
        db.session.rollback()
        return False


def marcar_producto_creado(usuario_id: int):
    """Marca que el usuario creó al menos un producto"""
    try:
        estado = obtener_o_crear_estado_onboarding(usuario_id)
        if not estado:
            return False
        
        estado.productos_creados = True
        
        # Verificar si completó onboarding
        if estado.tienda_creada:
            estado.onboarding_completado = True
            if not estado.fecha_completado:
                estado.fecha_completado = datetime.utcnow()
        
        db.session.commit()
        return True
        
    except Exception as e:
        print(f"Error marcar producto creado: {e}")
        db.session.rollback()
        return False


def completar_onboarding(usuario_id: int):
    """Marca el onboarding como completado manualmente"""
    try:
        estado = obtener_o_crear_estado_onboarding(usuario_id)
        if not estado:
            return False
        
        estado.tienda_creada = True
        estado.productos_creados = True
        estado.onboarding_completado = True
        estado.fecha_completado = datetime.utcnow()
        
        db.session.commit()
        return True
        
    except Exception as e:
        print(f"Error completar onboarding: {e}")
        db.session.rollback()
        return False


def resetear_onboarding(usuario_id: int):
    """Resetea el estado del onboarding (útil para testing)"""
    try:
        estado = OnboardingStatus.query.filter_by(usuario_id=usuario_id).first()
        if estado:
            db.session.delete(estado)
            db.session.commit()
        return True
        
    except Exception as e:
        print(f"Error resetear onboarding: {e}")
        db.session.rollback()
        return False


def base64_to_file(base64_string: str, filename: str):
    """
    Convierte una cadena base64 en un objeto FileStorage
    
    Args:
        base64_string: String base64 (puede incluir o no el prefijo data:image/...)
        filename: Nombre del archivo
    
    Returns:
        FileStorage: Objeto compatible con las funciones de procesamiento de imágenes
    """
    try:
        # Remover prefijo data:image si existe
        if ',' in base64_string:
            base64_string = base64_string.split(',', 1)[1]
        
        # Decodificar base64
        image_data = base64.b64decode(base64_string)
        
        # Crear objeto file-like
        image_stream = io.BytesIO(image_data)
        
        # Crear FileStorage
        file_storage = FileStorage(
            stream=image_stream,
            filename=filename,
            content_type='image/jpeg'  # Default, se puede ajustar según necesidad
        )
        
        return file_storage
        
    except Exception as e:
        print(f"Error convirtiendo base64 a file: {e}")
        return None


def completar_onboarding_completo(usuario_id: int, tienda_data: dict, producto_data: dict, 
                                  foto_perfil_base64: str = None, foto_portada_base64: str = None,
                                  imagenes_producto_base64: list = None):
    """
    Completa el onboarding de forma atómica: crea tienda + producto + marca onboarding completo
    
    Args:
        usuario_id: ID del usuario
        tienda_data: Diccionario con datos de la tienda
        producto_data: Diccionario con datos del producto
        foto_perfil_base64: Imagen de perfil en base64
        foto_portada_base64: Imagen de portada en base64
        imagenes_producto_base64: Lista de imágenes del producto en base64
    
    Returns:
        dict: {'tienda': Tienda, 'producto': Producto} o None si hay error
    """
    from ..controllers.store_controller import crear_tienda
    from ..controllers.product_controller import crear_producto
    
    try:
        # Iniciar transacción
        db.session.begin_nested()
        
        # 1. Convertir imágenes de tienda de base64 a FileStorage
        foto_perfil_file = None
        foto_portada_file = None
        
        if foto_perfil_base64:
            foto_perfil_file = base64_to_file(foto_perfil_base64, 'foto_perfil.jpg')
        
        if foto_portada_base64:
            foto_portada_file = base64_to_file(foto_portada_base64, 'foto_portada.jpg')
        
        # 2. Crear tienda usando controlador existente
        tienda = crear_tienda(tienda_data, foto_perfil_file, foto_portada_file, usuario_id)
        
        if not tienda:
            raise Exception("Error al crear la tienda")
        
        # 3. Convertir imágenes de producto de base64 a FileStorage
        imagenes_producto_files = []
        if imagenes_producto_base64:
            for idx, img_base64 in enumerate(imagenes_producto_base64):
                img_file = base64_to_file(img_base64, f'producto_img_{idx+1}.jpg')
                if img_file:
                    imagenes_producto_files.append(img_file)
        
        # 4. Crear producto usando controlador existente, pasando tienda_id
        producto = crear_producto(producto_data, imagenes_producto_files if imagenes_producto_files else None, tienda.tienda_id)
        
        if not producto:
            raise Exception("Error al crear el producto")
        
        # 5. Marcar onboarding como completado
        estado = obtener_o_crear_estado_onboarding(usuario_id)
        if not estado:
            raise Exception("Error al obtener estado de onboarding")
        
        estado.tienda_creada = True
        estado.productos_creados = True
        estado.onboarding_completado = True
        estado.fecha_completado = datetime.utcnow()
        
        # Commit de toda la transacción
        db.session.commit()
        
        return {
            'tienda': tienda,
            'producto': producto
        }
        
    except Exception as e:
        # Rollback en caso de error
        db.session.rollback()
        print(f"Error completar onboarding completo: {e}")
        import traceback
        traceback.print_exc()
        return None
