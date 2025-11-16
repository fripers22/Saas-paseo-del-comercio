from flask import Blueprint
from ..controllers import rating_controller

rating_bp = Blueprint('rating', __name__)

@rating_bp.route('/calificaciones', methods=['POST'])
def crear_calificacion():
    return rating_controller.crear_calificacion()

@rating_bp.route('/calificaciones/tienda/<int:tienda_id>', methods=['GET'])
def obtener_calificaciones_tienda(tienda_id):
    return rating_controller.obtener_calificaciones_tienda(tienda_id)
