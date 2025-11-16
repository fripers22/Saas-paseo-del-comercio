from .. import db
from datetime import datetime


class ProductoImagen(db.Model):
    """
    Modelo para galería de imágenes de productos
    Permite 2-5 imágenes por producto
    """
    __tablename__ = 'producto_imagen'
    
    imagen_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    producto_id = db.Column(db.Integer, db.ForeignKey('producto.producto_id'), nullable=False)
    url_imagen = db.Column(db.String(500), nullable=False)
    es_principal = db.Column(db.Boolean, default=False)  # Primera imagen = principal
    orden = db.Column(db.Integer, default=0)  # Para ordenar en galería
    fecha_subida = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<ProductoImagen {self.imagen_id} - Producto {self.producto_id}>'
    
    def to_dict(self):
        """Convertir a diccionario para JSON"""
        # Convertir rutas de static/ a /static/ para que Flask las sirva correctamente
        url_imagen = None
        if self.url_imagen:
            # Si la ruta empieza con "static/", la convertimos a "/static/"
            if self.url_imagen.startswith('static/'):
                url_imagen = '/' + self.url_imagen
            else:
                url_imagen = self.url_imagen
        
        return {
            'imagen_id': self.imagen_id,
            'producto_id': self.producto_id,
            'url_imagen': url_imagen,
            'es_principal': self.es_principal,
            'orden': self.orden,
            'fecha_subida': self.fecha_subida.isoformat() if self.fecha_subida else None
        }
