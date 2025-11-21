from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from src.controllers import store_controller
from src.controllers.onboarding_controller import marcar_tienda_creada
from src.models.store_model import Tienda

tienda_bp = Blueprint("tienda", __name__)

@tienda_bp.route("/crear", methods=["POST"])
@login_required
def crear():
    """
    Crea una nueva tienda con fotos de perfil y portada
    Soporta tanto JSON como multipart/form-data
    """
    try:
        # Soportar tanto JSON como form-data
        if request.is_json:
            data = request.get_json()
            foto_perfil = None
            foto_portada = None
        else:
            data = request.form.to_dict()
            foto_perfil = request.files.get('foto_perfil')
            foto_portada = request.files.get('foto_portada')
        
        tienda = store_controller.crear_tienda(data, foto_perfil, foto_portada)
        
        if tienda:
            # Marcar en onboarding
            marcar_tienda_creada(current_user.id_usuario)
            
            return jsonify({
                "mensaje": "Tienda creada exitosamente",
                "tienda": tienda.to_dict()
            }), 201
        else:
            return jsonify({"error": "Error al crear la tienda"}), 400
    except Exception as e:
        print(f"Error en crear tienda: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@tienda_bp.route("/todas", methods=["GET"])
def listar_tiendas():
    """Lista todas las tiendas con filtros opcionales"""
    try:
        # Obtener parámetros de query
        premium = request.args.get('premium', type=lambda v: v.lower() == 'true')
        categoria = request.args.get('categoria')
        search = request.args.get('search')
        discount_min = request.args.get('discount_min', type=int)
        limit = request.args.get('limit', default=20, type=int)
        offset = request.args.get('offset', default=0, type=int)
        
        # Obtener todas las tiendas primero
        tiendas = store_controller.listar_todas_tiendas()
        
        # Aplicar filtros
        if premium is not None:
            tiendas = [t for t in tiendas if t.calificacion_promedio >= 4.5]
        
        if search:
            search_lower = search.lower()
            tiendas = [t for t in tiendas if search_lower in t.nombre.lower() or 
                      (t.descripcion and search_lower in t.descripcion.lower())]
        
        # Paginación
        total = len(tiendas)
        tiendas = tiendas[offset:offset + limit]
        
        resultado = [tienda.to_dict() for tienda in tiendas]
        return jsonify({
            "total": total,
            "limit": limit,
            "offset": offset,
            "tiendas": resultado
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@tienda_bp.route("/destacadas", methods=["GET"])
def listar_destacadas():
    """Lista tiendas destacadas (premium con mejor calificación)"""
    try:
        limit = request.args.get('limit', default=10, type=int)
        
        tiendas = store_controller.listar_todas_tiendas()
        
        # Filtrar por calificación >= 4.5 y ordenar por calificación
        destacadas = sorted(
            [t for t in tiendas if t.calificacion_promedio >= 4.5],
            key=lambda x: x.calificacion_promedio,
            reverse=True
        )[:limit]
        
        resultado = [tienda.to_dict() for tienda in destacadas]
        return jsonify({
            "total": len(resultado),
            "tiendas": resultado
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@tienda_bp.route("/<slug>", methods=["GET"])
def obtener_por_slug(slug):
    """Obtiene una tienda por su slug"""
    try:
        tienda = store_controller.obtener_tienda_por_slug(slug)
        if tienda:
            return jsonify(tienda.to_dict()), 200
        else:
            return jsonify({"error": "Tienda no encontrada"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@tienda_bp.route("/mi-tienda", methods=["GET"])
@login_required
def obtener_mi_tienda():
    """Obtiene la tienda del usuario autenticado"""
    try:
        tienda = store_controller.obtener_tienda_usuario(current_user.id_usuario)
        if tienda:
            return jsonify(tienda.to_dict()), 200
        else:
            return jsonify({"error": "No tienes una tienda creada"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500
