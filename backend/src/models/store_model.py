from .. import db
from datetime import datetime


class Tienda(db.Model):
    tienda_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    slug = db.Column(db.String(150), unique=True, nullable=True)  # URL amigable única
    nombre = db.Column(db.String(100), nullable=False)
    
    # Imágenes
    foto_perfil_url = db.Column(db.String(255))  # Ruta/URL de la imagen
    foto_perfil_base64 = db.Column(db.LargeBinary)  # Opcional: base64
    foto_portada_url = db.Column(db.String(255), nullable=True)  # Banner/portada
    
    descripcion = db.Column(db.String(500))
    categoria = db.Column(db.String(50), nullable=False)
    
    # Ubicación
    direccion = db.Column(db.String(255), nullable=True)  # Ahora opcional
    latitud = db.Column(db.Float, nullable=True)  # Ahora opcional
    longitud = db.Column(db.Float, nullable=True)  # Ahora opcional
    
    # Contacto
    contacto = db.Column(db.String(50))
    correo_electronico = db.Column(db.String(100))
    instagram = db.Column(db.String(100), nullable=True)
    facebook = db.Column(db.String(100), nullable=True)
    whatsapp = db.Column(db.String(50), nullable=False)  # Campo obligatorio para contacto de ventas
    
    # Horarios
    horario_apertura = db.Column(db.Time, nullable=True)  # Ahora opcional
    horario_cierre = db.Column(db.Time, nullable=True)  # Ahora opcional
    dias_activos = db.Column(db.Text, nullable=True)  # JSON: ["lunes", "martes", ...]
    
    # Metadata
    calificacion_estrellas = db.Column(db.Float, default=0)
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relaciones
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuario.id_usuario"), nullable=False)
    usuario = db.relationship("Usuario", backref=db.backref("tiendas", lazy=True))
    
    def __repr__(self):
        return f'<Tienda {self.nombre}>'
    
    def to_dict(self):
        """Convertir a diccionario para JSON"""
        import json
        
        # Convertir rutas de static/ a /static/ para que Flask las sirva correctamente
        foto_perfil = None
        if self.foto_perfil_url:
            # Si la ruta empieza con "static/", la convertimos a "/static/"
            if self.foto_perfil_url.startswith('static/'):
                foto_perfil = '/' + self.foto_perfil_url
            else:
                foto_perfil = self.foto_perfil_url
        
        foto_portada = None
        if self.foto_portada_url:
            # Si la ruta empieza con "static/", la convertimos a "/static/"
            if self.foto_portada_url.startswith('static/'):
                foto_portada = '/' + self.foto_portada_url
            else:
                foto_portada = self.foto_portada_url
        
        return {
            'tienda_id': self.tienda_id,
            'slug': self.slug,
            'nombre': self.nombre,
            'foto_perfil_url': foto_perfil,
            'foto_portada_url': foto_portada,
            'descripcion': self.descripcion,
            'categoria': self.categoria,
            'direccion': self.direccion,
            'latitud': self.latitud,
            'longitud': self.longitud,
            'contacto': self.contacto,
            'correo_electronico': self.correo_electronico,
            'instagram': self.instagram,
            'facebook': self.facebook,
            'horario_apertura': str(self.horario_apertura) if self.horario_apertura else None,
            'horario_cierre': str(self.horario_cierre) if self.horario_cierre else None,
            'dias_activos': json.loads(self.dias_activos) if self.dias_activos else [],
            'whatsapp': self.whatsapp,
            'calificacion_estrellas': self.calificacion_estrellas,
            'fecha_creacion': self.fecha_creacion.isoformat() if self.fecha_creacion else None
        }