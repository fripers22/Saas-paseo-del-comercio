from .. import db

class CalificacionTienda(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    tienda_id = db.Column(db.Integer, db.ForeignKey('tienda.tienda_id'), nullable=False)
    estrellas = db.Column(db.Float, nullable=False)
    comentario = db.Column(db.String(500))
    nombre_cliente = db.Column(db.String(100))
    fecha = db.Column(db.DateTime, server_default=db.func.now())

    tienda = db.relationship('Tienda', backref=db.backref('calificaciones', lazy=True))
