from .. import db


# Esquema de roles {admin: 1, empleado: 2, cliente: 3}
class Rol(db.Model):
    id_rol = db.Column(db.Integer, primary_key=True)
    nombre_rol = db.Column(db.String(100), nullable=False)
