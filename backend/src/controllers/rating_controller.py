from flask import jsonify, request
from .. import db
from ..models import CalificacionTienda, Tienda

def crear_calificacion():
    """Crear una nueva calificación para una tienda"""
    try:
        data = request.get_json()
        tienda_id = data.get('tienda_id')
        estrellas = data.get('estrellas')
        comentario = data.get('comentario', '').strip()
        nombre_cliente = data.get('nombre_cliente', '').strip()

        # Validaciones
        if not tienda_id:
            return jsonify({'error': 'tienda_id es requerido'}), 400
        
        if not estrellas or not isinstance(estrellas, (int, float)) or estrellas < 1 or estrellas > 5:
            return jsonify({'error': 'estrellas debe ser un número entre 1 y 5'}), 400
        
        if not comentario or len(comentario) < 10:
            return jsonify({'error': 'El comentario debe tener al menos 10 caracteres'}), 400
        
        if len(comentario) > 500:
            return jsonify({'error': 'El comentario no puede exceder 500 caracteres'}), 400
        
        if not nombre_cliente or len(nombre_cliente) < 2:
            return jsonify({'error': 'El nombre del cliente debe tener al menos 2 caracteres'}), 400

        # Verificar que la tienda existe
        tienda = Tienda.query.get(tienda_id)
        if not tienda:
            return jsonify({'error': 'Tienda no encontrada'}), 404

        # Crear la calificación
        nueva_calificacion = CalificacionTienda(
            tienda_id=tienda_id,
            estrellas=estrellas,
            comentario=comentario,
            nombre_cliente=nombre_cliente
        )

        db.session.add(nueva_calificacion)
        db.session.commit()

        # Actualizar promedio de calificaciones de la tienda
        actualizar_promedio_tienda(tienda_id)

        return jsonify({
            'mensaje': 'Calificación creada exitosamente',
            'calificacion': {
                'id': nueva_calificacion.id,
                'tienda_id': nueva_calificacion.tienda_id,
                'estrellas': nueva_calificacion.estrellas,
                'comentario': nueva_calificacion.comentario,
                'nombre_cliente': nueva_calificacion.nombre_cliente,
                'fecha': nueva_calificacion.fecha.isoformat()
            }
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


def obtener_calificaciones_tienda(tienda_id):
    """Obtener todas las calificaciones de una tienda"""
    try:
        # Verificar que la tienda existe
        tienda = Tienda.query.get(tienda_id)
        if not tienda:
            return jsonify({'error': 'Tienda no encontrada'}), 404

        # Obtener calificaciones ordenadas por fecha (más recientes primero)
        calificaciones = CalificacionTienda.query.filter_by(tienda_id=tienda_id)\
            .order_by(CalificacionTienda.fecha.desc()).all()

        calificaciones_data = [{
            'id': cal.id,
            'estrellas': cal.estrellas,
            'comentario': cal.comentario,
            'nombre_cliente': cal.nombre_cliente,
            'fecha': cal.fecha.isoformat()
        } for cal in calificaciones]

        # Calcular estadísticas
        total_calificaciones = len(calificaciones_data)
        promedio_estrellas = tienda.calificacion_estrellas if tienda.calificacion_estrellas else 0

        return jsonify({
            'calificaciones': calificaciones_data,
            'total': total_calificaciones,
            'promedio': round(promedio_estrellas, 1)
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


def actualizar_promedio_tienda(tienda_id):
    """Actualizar el promedio de calificaciones de una tienda"""
    try:
        calificaciones = CalificacionTienda.query.filter_by(tienda_id=tienda_id).all()
        
        if calificaciones:
            promedio = sum(cal.estrellas for cal in calificaciones) / len(calificaciones)
            tienda = Tienda.query.get(tienda_id)
            tienda.calificacion_estrellas = promedio
            db.session.commit()
    except Exception as e:
        db.session.rollback()
        raise e
