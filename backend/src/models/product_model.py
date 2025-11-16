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
    descripcion_altura = db.Column(db.Integer, nullable=True, default=500)  # Altura del editor de descripción en píxeles
    precio = db.Column(db.Numeric(10, 2), nullable=False)
    tiene_descuento = db.Column(db.Boolean, default=False)  # Indica si el producto tiene descuento
    precio_original = db.Column(db.Numeric(10, 2), nullable=True)  # Precio antes del descuento
    categoria_producto = db.Column(db.String(100), nullable=False)
    tiene_envio = db.Column(db.Boolean, default=False)
    precio_envio = db.Column(db.Numeric(10, 2), nullable=True)  # Precio del envío (NULL si es gratis)
    stock_disponible = db.Column(db.Boolean, default=True)
    cantidad_disponible = db.Column(db.Integer, nullable=True)
    estado = db.Column(db.String(20), default='activo')  # activo, pausado, agotado
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)
    fecha_actualizacion = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Campos específicos por categoría (opcionales)
    talla = db.Column(db.String(50), nullable=True)
    color = db.Column(db.String(50), nullable=True)
    material = db.Column(db.String(100), nullable=True)
    marca = db.Column(db.String(100), nullable=True)
    modelo = db.Column(db.String(100), nullable=True)
    peso = db.Column(db.String(50), nullable=True)
    dimensiones = db.Column(db.String(100), nullable=True)
    garantia = db.Column(db.String(100), nullable=True)
    fecha_vencimiento = db.Column(db.Date, nullable=True)
    ingredientes = db.Column(db.Text, nullable=True)
    edad_recomendada = db.Column(db.String(50), nullable=True)
    autor = db.Column(db.String(200), nullable=True)
    editorial = db.Column(db.String(200), nullable=True)
    isbn = db.Column(db.String(50), nullable=True)
    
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
            'descripcion_altura': self.descripcion_altura,
            'precio': float(self.precio),
            'tiene_descuento': self.tiene_descuento,
            'precio_original': float(self.precio_original) if self.precio_original is not None else None,
            'categoria_producto': self.categoria_producto,
            'tiene_envio': self.tiene_envio,
            'precio_envio': float(self.precio_envio) if self.precio_envio is not None else None,
            'stock_disponible': self.stock_disponible,
            'cantidad_disponible': self.cantidad_disponible,
            'estado': self.estado,
            'fecha_creacion': self.fecha_creacion.isoformat() if self.fecha_creacion else None,
            'fecha_actualizacion': self.fecha_actualizacion.isoformat() if self.fecha_actualizacion else None,
            'imagenes': [img.to_dict() for img in self.imagenes],
            # Campos específicos por categoría
            'talla': self.talla,
            'color': self.color,
            'material': self.material,
            'marca': self.marca,
            'modelo': self.modelo,
            'peso': self.peso,
            'dimensiones': self.dimensiones,
            'garantia': self.garantia,
            'fecha_vencimiento': self.fecha_vencimiento.isoformat() if self.fecha_vencimiento else None,
            'ingredientes': self.ingredientes,
            'edad_recomendada': self.edad_recomendada,
            'autor': self.autor,
            'editorial': self.editorial,
            'isbn': self.isbn,
        }
