from src import db
from ..Models.tienda_model import Tienda
from sqlalchemy import desc
from datetime import time
import base64
import os

def crear_tienda(data, foto_file=None):
    from flask_login import current_user
    nueva_tienda = Tienda()
    nueva_tienda.nombre = data.get('nombre')
    nueva_tienda.descripcion = data.get('descripcion')
    nueva_tienda.categoria = data.get('categoria')
    nueva_tienda.direccion = data.get('direccion')
    nueva_tienda.latitud = data.get('latitud')
    nueva_tienda.longitud = data.get('longitud')
    nueva_tienda.contacto = data.get('contacto')
    nueva_tienda.correo_electronico = data.get('correo_electronico')
    nueva_tienda.horario_apertura = time.fromisoformat(data.get('horario_apertura'))
    nueva_tienda.horario_cierre = time.fromisoformat(data.get('horario_cierre'))
    nueva_tienda.usuario_id = current_user.id_usuario if hasattr(current_user, 'id_usuario') else None

    # Manejo de foto de perfil
    if foto_file:
        filename = f"{nueva_tienda.nombre}_perfil.jpg"
        folder = os.path.join('static', 'tiendas')
        os.makedirs(folder, exist_ok=True)
        filepath = os.path.join(folder, filename)
        foto_file.save(filepath)
        nueva_tienda.foto_perfil_url = filepath
        foto_file.seek(0)
        nueva_tienda.foto_perfil_base64 = base64.b64encode(foto_file.read())

    try:
        db.session.add(nueva_tienda)
        db.session.commit()
        return nueva_tienda
    except Exception as e:
        db.session.rollback()
        print(f"Error crear tienda: {e}")
        return None
