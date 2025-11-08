from src import db
from ..models.store_model import Tienda
from ..utils.image_processor import guardar_imagen_optimizada, validar_formato_imagen
from ..utils.slug_generator import generar_slug_unico
from sqlalchemy import desc
from datetime import time
import os
import json


def crear_tienda(data, foto_perfil=None, foto_portada=None, usuario_id=None):
    """
    Crea una nueva tienda con todos los campos actualizados
    
    Args:
        data: Diccionario con los datos de la tienda
        foto_perfil: Archivo de foto de perfil
        foto_portada: Archivo de foto de portada/banner
        usuario_id: ID del usuario (opcional, usa current_user si no se proporciona)
    
    Returns:
        Tienda: Objeto tienda creado o None si hay error
    """
    from flask_login import current_user
    
    try:
        nueva_tienda = Tienda()
        
        # Datos básicos
        nueva_tienda.nombre = data.get('nombre')
        nueva_tienda.descripcion = data.get('descripcion')
        nueva_tienda.categoria = data.get('categoria')
        
        # Ubicación - ahora opcional
        nueva_tienda.direccion = data.get('direccion_fisica') or data.get('direccion')
        latitud = data.get('latitud')
        longitud = data.get('longitud')
        nueva_tienda.latitud = float(latitud) if latitud else None
        nueva_tienda.longitud = float(longitud) if longitud else None
        
        # Contacto
        nueva_tienda.contacto = data.get('telefono') or data.get('contacto')
        nueva_tienda.correo_electronico = data.get('email') or data.get('correo_electronico')
        nueva_tienda.whatsapp = data.get('whatsapp')  # Campo obligatorio
        nueva_tienda.instagram = data.get('instagram')
        nueva_tienda.facebook = data.get('facebook')
        
        # Horarios - procesamos hora_apertura y hora_cierre si vienen
        hora_apertura = data.get('hora_apertura') or data.get('horario_apertura')
        hora_cierre = data.get('hora_cierre') or data.get('horario_cierre')
        
        try:
            if hora_apertura:
                nueva_tienda.horario_apertura = time.fromisoformat(hora_apertura)
            else:
                nueva_tienda.horario_apertura = None
        except ValueError:
            nueva_tienda.horario_apertura = None
        
        try:
            if hora_cierre:
                nueva_tienda.horario_cierre = time.fromisoformat(hora_cierre)
            else:
                nueva_tienda.horario_cierre = None
        except ValueError:
            nueva_tienda.horario_cierre = None
        
        # Días activos (convertir lista a JSON string)
        dias_activos = data.get('dias_activos', [])
        if isinstance(dias_activos, str):
            dias_activos = json.loads(dias_activos)
        nueva_tienda.dias_activos = json.dumps(dias_activos) if dias_activos else None
        
        # Usuario - usa el parámetro si se proporciona, sino current_user
        if usuario_id:
            nueva_tienda.usuario_id = usuario_id
        else:
            nueva_tienda.usuario_id = current_user.id_usuario if hasattr(current_user, 'id_usuario') else None
        
        # Guardar temporalmente para obtener ID (necesario para slug y nombres de archivo)
        db.session.add(nueva_tienda)
        db.session.flush()  # Obtiene el ID sin hacer commit
        
        # Generar slug único
        nueva_tienda.slug = generar_slug_unico(nueva_tienda.nombre, Tienda)
        
        # Procesar foto de perfil
        if foto_perfil and validar_formato_imagen(foto_perfil.filename):
            folder = os.path.join('static', 'tiendas', nueva_tienda.slug)
            nombre_archivo = f"perfil_{nueva_tienda.tienda_id}"
            ruta = guardar_imagen_optimizada(foto_perfil, 'perfil_tienda', folder, nombre_archivo)
            nueva_tienda.foto_perfil_url = ruta
        
        # Procesar foto de portada
        if foto_portada and validar_formato_imagen(foto_portada.filename):
            folder = os.path.join('static', 'tiendas', nueva_tienda.slug)
            nombre_archivo = f"portada_{nueva_tienda.tienda_id}"
            ruta = guardar_imagen_optimizada(foto_portada, 'portada_tienda', folder, nombre_archivo)
            nueva_tienda.foto_portada_url = ruta
        
        # Commit final
        db.session.commit()
        return nueva_tienda
        
    except Exception as e:
        db.session.rollback()
        print(f"Error crear tienda: {e}")
        import traceback
        traceback.print_exc()
        return None


def obtener_tienda_por_slug(slug: str):
    """Obtiene una tienda por su slug"""
    return Tienda.query.filter_by(slug=slug).first()


def obtener_tienda_por_id(tienda_id: int):
    """Obtiene una tienda por su ID"""
    return Tienda.query.get(tienda_id)


def obtener_tienda_usuario(usuario_id: int):
    """Obtiene la tienda de un usuario (1 tienda por usuario)"""
    return Tienda.query.filter_by(usuario_id=usuario_id).first()


def listar_todas_tiendas():
    """Lista todas las tiendas"""
    return Tienda.query.all()
