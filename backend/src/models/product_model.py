from .. import db
from datetime import datetime


class Producto(db.Model):
    """
    Modelo para productos de las tiendas
    """
    __tablename__ = 'producto'
    
    producto_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    tienda_id = db.Column(db.Integer, db.ForeignKey('tienda.tienda_id'), nullable=False)
    nombre = db.Column(db.String(200), nullable=False)
    descripcion = db.Column(db.Text, nullable=False)
    precio = db.Column(db.Numeric(10, 2), nullable=False)
    categoria_producto = db.Column(db.String(100), nullable=False)
    tiene_envio = db.Column(db.Boolean, default=False)
    precio_envio = db.Column(db.Numeric(10, 2), nullable=True)  # Precio del envío (NULL si es gratis)
    stock_disponible = db.Column(db.Boolean, default=True)
    cantidad_disponible = db.Column(db.Integer, nullable=True)
    estado = db.Column(db.String(20), default='activo')  # activo, pausado, agotado
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)
    fecha_actualizacion = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relaciones
    tienda = db.relationship('Tienda', backref=db.backref('productos', lazy=True, cascade='all, delete-orphan'))
    imagenes = db.relationship('ProductoImagen', backref='producto', lazy=True, cascade='all, delete-orphan', order_by='ProductoImagen.orden')
    
    def __repr__(self):
        return f'<Producto {self.nombre}>'
    
    def to_dict(self):
        """Convertir a diccionario para JSON"""
        return {
            'producto_id': self.producto_id,
            'tienda_id': self.tienda_id,
            'nombre': self.nombre,
            'descripcion': self.descripcion,
            'precio': float(self.precio),
            'categoria_producto': self.categoria_producto,
            'tiene_envio': self.tiene_envio,
            'precio_envio': float(self.precio_envio) if self.precio_envio is not None else None,
            'stock_disponible': self.stock_disponible,
            'cantidad_disponible': self.cantidad_disponible,
            'estado': self.estado,
            'fecha_creacion': self.fecha_creacion.isoformat() if self.fecha_creacion else None,
            'fecha_actualizacion': self.fecha_actualizacion.isoformat() if self.fecha_actualizacion else None,
            'imagenes': [img.to_dict() for img in self.imagenes]
        }
