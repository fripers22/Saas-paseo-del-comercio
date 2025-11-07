from .. import db

class Tienda(db.Model):
    tienda_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre = db.Column(db.String(100), nullable=False)
    foto_perfil_url = db.Column(db.String(255))  # Ruta/URL de la imagen
    foto_perfil_base64 = db.Column(db.LargeBinary)  # Opcional: base64
    descripcion = db.Column(db.String(500))
    categoria = db.Column(db.String(50), nullable=False)
    direccion = db.Column(db.String(255), nullable=False)
    latitud = db.Column(db.Float, nullable=False)
    longitud = db.Column(db.Float, nullable=False)
    contacto = db.Column(db.String(50))
    correo_electronico = db.Column(db.String(100))
    horario_apertura = db.Column(db.Time, nullable=False)
    horario_cierre = db.Column(db.Time, nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuario.id_usuario"), nullable=False)
    usuario = db.relationship("Usuario", backref=db.backref("tiendas", lazy=True))
    calificacion_estrellas = db.Column(db.Float, default=0)