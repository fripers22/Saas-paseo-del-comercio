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
    
    print("=" * 80)
    print("🎉 [onboarding_controller] INICIANDO COMPLETAR ONBOARDING COMPLETO")
    print("=" * 80)
    print(f"👤 [onboarding_controller] Usuario ID: {usuario_id}")
    print(f"📋 [onboarding_controller] Datos de tienda: {list(tienda_data.keys()) if tienda_data else 'None'}")
    print(f"📦 [onboarding_controller] Datos de producto: {list(producto_data.keys()) if producto_data else 'None'}")
    print(f"🖼️ [onboarding_controller] Tiene foto perfil: {bool(foto_perfil_base64)}")
    print(f"🖼️ [onboarding_controller] Tiene foto portada: {bool(foto_portada_base64)}")
    print(f"🖼️ [onboarding_controller] Cantidad imágenes producto: {len(imagenes_producto_base64) if imagenes_producto_base64 else 0}")
    
    try:
        # Iniciar transacción
        print("\n🔄 [onboarding_controller] Paso 1: Iniciando transacción nested...")
        db.session.begin_nested()
        print("✅ [onboarding_controller] Transacción iniciada")
        
        # 1. Convertir imágenes de tienda de base64 a FileStorage
        print("\n🔄 [onboarding_controller] Paso 2: Convirtiendo imágenes de tienda...")
        foto_perfil_file = None
        foto_portada_file = None
        
        if foto_perfil_base64:
            print(f"   📸 [onboarding_controller] Convirtiendo foto de perfil (tamaño: {len(foto_perfil_base64)} caracteres)...")
            foto_perfil_file = base64_to_file(foto_perfil_base64, 'foto_perfil.jpg')
            print(f"   ✅ [onboarding_controller] Foto de perfil convertida: {bool(foto_perfil_file)}")
        
        if foto_portada_base64:
            print(f"   📸 [onboarding_controller] Convirtiendo foto de portada (tamaño: {len(foto_portada_base64)} caracteres)...")
            foto_portada_file = base64_to_file(foto_portada_base64, 'foto_portada.jpg')
            print(f"   ✅ [onboarding_controller] Foto de portada convertida: {bool(foto_portada_file)}")
        
        # 2. Crear tienda usando controlador existente
        print(f"\n🔄 [onboarding_controller] Paso 3: Creando tienda para usuario {usuario_id}...")
        print(f"   📋 [onboarding_controller] Datos tienda: {tienda_data}")
        tienda = crear_tienda(tienda_data, foto_perfil_file, foto_portada_file, usuario_id)
        
        if not tienda:
            print("❌ [onboarding_controller] ERROR: crear_tienda retornó None")
            raise Exception("Error al crear la tienda")
        
        print(f"✅ [onboarding_controller] Tienda creada exitosamente!")
        print(f"   🏪 [onboarding_controller] Tienda ID: {tienda.tienda_id}")
        print(f"   🏪 [onboarding_controller] Nombre: {tienda.nombre}")
        print(f"   🏪 [onboarding_controller] Slug: {tienda.slug}")
        
        # 3. Convertir imágenes de producto de base64 a FileStorage
        print(f"\n🔄 [onboarding_controller] Paso 4: Convirtiendo imágenes de producto...")
        imagenes_producto_files = []
        if imagenes_producto_base64:
            print(f"   📸 [onboarding_controller] Procesando {len(imagenes_producto_base64)} imágenes...")
            for idx, img_base64 in enumerate(imagenes_producto_base64):
                print(f"   📸 [onboarding_controller] Convirtiendo imagen {idx+1}/{len(imagenes_producto_base64)} (tamaño: {len(img_base64) if img_base64 else 0} caracteres)...")
                img_file = base64_to_file(img_base64, f'producto_img_{idx+1}.jpg')
                if img_file:
                    imagenes_producto_files.append(img_file)
                    print(f"   ✅ [onboarding_controller] Imagen {idx+1} convertida exitosamente")
                else:
                    print(f"   ⚠️ [onboarding_controller] No se pudo convertir imagen {idx+1}")
            print(f"✅ [onboarding_controller] Total imágenes convertidas: {len(imagenes_producto_files)}")
        else:
            print("   ℹ️ [onboarding_controller] No hay imágenes de producto para convertir")
        
        # 4. Crear producto usando controlador existente, pasando tienda_id
        print(f"\n🔄 [onboarding_controller] Paso 5: Creando producto para tienda {tienda.tienda_id}...")
        print(f"   📦 [onboarding_controller] Datos producto: {producto_data}")
        producto = crear_producto(producto_data, imagenes_producto_files if imagenes_producto_files else None, tienda.tienda_id)
        
        if not producto:
            print("❌ [onboarding_controller] ERROR: crear_producto retornó None")
            raise Exception("Error al crear el producto")
        
        print(f"✅ [onboarding_controller] Producto creado exitosamente!")
        print(f"   📦 [onboarding_controller] Producto ID: {producto.producto_id}")
        print(f"   📦 [onboarding_controller] Nombre: {producto.nombre}")
        print(f"   📦 [onboarding_controller] Precio: {producto.precio}")
        
        # 5. Marcar onboarding como completado
        print(f"\n🔄 [onboarding_controller] Paso 6: Actualizando estado de onboarding...")
        estado = obtener_o_crear_estado_onboarding(usuario_id)
        if not estado:
            print("❌ [onboarding_controller] ERROR: No se pudo obtener estado de onboarding")
            raise Exception("Error al obtener estado de onboarding")
        
        print(f"   📊 [onboarding_controller] Estado obtenido, actualizando flags...")
        estado.tienda_creada = True
        estado.productos_creados = True
        estado.onboarding_completado = True
        estado.fecha_completado = datetime.utcnow()
        print(f"✅ [onboarding_controller] Estado actualizado: tienda=True, productos=True, completado=True")
        
        # Commit de toda la transacción
        print(f"\n🔄 [onboarding_controller] Paso 7: Haciendo commit de la transacción...")
        db.session.commit()
        print(f"✅ [onboarding_controller] Commit exitoso")
        
        print("\n" + "=" * 80)
        print("🎉 [onboarding_controller] ONBOARDING COMPLETADO EXITOSAMENTE")
        print("=" * 80)
        print(f"✅ Tienda ID: {tienda.tienda_id}, Nombre: {tienda.nombre}")
        print(f"✅ Producto ID: {producto.producto_id}, Nombre: {producto.nombre}")
        print("=" * 80)
        
        return {
            'tienda': tienda,
            'producto': producto
        }
        
    except Exception as e:
        # Rollback en caso de error
        print("\n" + "=" * 80)
        print("❌ [onboarding_controller] ERROR EN COMPLETAR ONBOARDING")
        print("=" * 80)
        print(f"❌ [onboarding_controller] Error: {e}")
        print(f"❌ [onboarding_controller] Tipo: {type(e)}")
        db.session.rollback()
        print(f"🔄 [onboarding_controller] Rollback ejecutado")
        import traceback
        print("\n📋 [onboarding_controller] Stack trace completo:")
        traceback.print_exc()
        print("=" * 80)
        return None
