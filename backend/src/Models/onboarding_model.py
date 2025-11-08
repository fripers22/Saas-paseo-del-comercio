from .. import db
from datetime import datetime


class OnboardingStatus(db.Model):
    """
    Modelo para trackear el estado del onboarding de nuevos usuarios
    """
    __tablename__ = 'onboarding_status'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuario.id_usuario'), unique=True, nullable=False)
    tienda_creada = db.Column(db.Boolean, default=False)
    productos_creados = db.Column(db.Boolean, default=False)
    onboarding_completado = db.Column(db.Boolean, default=False)
    fecha_inicio = db.Column(db.DateTime, default=datetime.utcnow)
    fecha_completado = db.Column(db.DateTime, nullable=True)
    
    # Relación
    usuario = db.relationship('Usuario', backref=db.backref('onboarding_status', uselist=False, lazy=True))
    
    def __repr__(self):
        return f'<OnboardingStatus Usuario {self.usuario_id} - Completado: {self.onboarding_completado}>'
    
    def to_dict(self):
        """Convertir a diccionario para JSON"""
        return {
            'usuario_id': self.usuario_id,
            'tienda_creada': self.tienda_creada,
            'productos_creados': self.productos_creados,
            'onboarding_completado': self.onboarding_completado,
            'fecha_inicio': self.fecha_inicio.isoformat() if self.fecha_inicio else None,
            'fecha_completado': self.fecha_completado.isoformat() if self.fecha_completado else None
        }
