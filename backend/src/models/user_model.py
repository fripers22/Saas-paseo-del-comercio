from .. import db
from werkzeug.security import check_password_hash, generate_password_hash
from flask_login import UserMixin
from datetime import datetime


class Usuario(db.Model, UserMixin):
    id_usuario = db.Column(db.Integer, primary_key=True)
    rol_id = db.Column(
        db.Integer, db.ForeignKey("rol.id_rol"), nullable=False, default=3
    )
    email = db.Column(db.String(100), unique=True)
    username = db.Column(db.String(100))
    telefono = db.Column(db.String(100))
    password_hash = db.Column(db.String(150))
    date_joined = db.Column(db.DateTime(), default=datetime.utcnow)

    roles = db.relationship(
        "Rol",
        backref=db.backref("usuario", lazy=True),
    )

    def get_id(self):
        """Return the user ID as string."""
        return str(self.id_usuario)

    @property
    def password(self):
        raise AttributeError("Password is not a readable Attribute")

    @password.setter
    def password(self, password):
        self.password_hash = generate_password_hash(password=password)

    def verify_password(self, password):
        return check_password_hash(self.password_hash, password=password)

    def __str__(self):
        return f"Usuario {self.username} ({self.email})"
