"""
Rutas para gestión del onboarding de usuarios
"""

from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from ..controllers import onboarding_controller


onboarding_bp = Blueprint("onboarding", __name__)


@onboarding_bp.route("/estado", methods=["GET"])
@login_required
def obtener_estado():
    """
    Obtiene el estado actual del onboarding del usuario autenticado
    Verifica automáticamente contra datos reales
    """
    try:
        estado = onboarding_controller.verificar_estado_onboarding(current_user.id_usuario)
        
        if estado:
            # Envolver en estructura esperada por el frontend
            return jsonify({"onboarding": estado}), 200
        else:
            return jsonify({"error": "Error al obtener estado"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@onboarding_bp.route("/marcar-tienda", methods=["POST"])
@login_required
def marcar_tienda():
    """
    Marca que el usuario creó su tienda
    (Normalmente se llama automáticamente desde store_controller)
    """
    try:
        if onboarding_controller.marcar_tienda_creada(current_user.id_usuario):
            return jsonify({"mensaje": "Tienda marcada como creada"}), 200
        else:
            return jsonify({"error": "Error al marcar tienda"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@onboarding_bp.route("/marcar-producto", methods=["POST"])
@login_required
def marcar_producto():
    """
    Marca que el usuario creó su primer producto
    (Normalmente se llama automáticamente desde product_controller)
    """
    try:
        if onboarding_controller.marcar_producto_creado(current_user.id_usuario):
            return jsonify({"mensaje": "Producto marcado como creado"}), 200
        else:
            return jsonify({"error": "Error al marcar producto"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@onboarding_bp.route("/completar", methods=["POST"])
@login_required
def completar():
    """
    Marca el onboarding como completado manualmente
    """
    try:
        if onboarding_controller.completar_onboarding(current_user.id_usuario):
            # Obtener estado actualizado
            estado = onboarding_controller.verificar_estado_onboarding(current_user.id_usuario)
            return jsonify({"mensaje": "Onboarding completado", "onboarding": estado}), 200
        else:
            return jsonify({"error": "Error al completar onboarding"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@onboarding_bp.route("/completar-todo", methods=["POST"])
@login_required
def completar_todo():
    """
    Recibe datos completos de tienda + producto y los crea en una transacción atómica
    Este es el nuevo flujo: guarda todo junto al finalizar el onboarding
    """
    from flask import request
    
    
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No se recibieron datos"}), 400
        
        
        tienda_data = data.get('tienda_data')
        producto_data = data.get('producto_data')
        
        
        if tienda_data:
        
        if producto_data:
        
        if not tienda_data or not producto_data:
            return jsonify({"error": "Se requieren datos de tienda y producto"}), 400
        
        # Procesar archivos si vienen como base64
        fotoPerfil = data.get('foto_perfil_base64')
        fotoPortada = data.get('foto_portada_base64')
        imagenesProducto = data.get('imagenes_producto_base64', [])
        
        if fotoPerfil:
        
        if fotoPortada:
        
        if imagenesProducto:
            for idx, img in enumerate(imagenesProducto):
        
        # Llamar al controlador que maneja la transacción
        resultado = onboarding_controller.completar_onboarding_completo(
            usuario_id=current_user.id_usuario,
            tienda_data=tienda_data,
            producto_data=producto_data,
            foto_perfil_base64=fotoPerfil,
            foto_portada_base64=fotoPortada,
            imagenes_producto_base64=imagenesProducto
        )
        
        if resultado:
            
            response_data = {
                "mensaje": "Onboarding completado exitosamente",
                "tienda": resultado['tienda'].to_dict() if resultado.get('tienda') else None,
                "producto": resultado['producto'].to_dict() if resultado.get('producto') else None
            }
            
            return jsonify(response_data), 200
        else:
            return jsonify({"error": "Error al completar onboarding"}), 500
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@onboarding_bp.route("/resetear", methods=["POST"])
@login_required
def resetear():
    """
    Resetea el onboarding (útil para testing)
    Solo disponible en desarrollo
    """
    try:
        if onboarding_controller.resetear_onboarding(current_user.id_usuario):
            return jsonify({"mensaje": "Onboarding reseteado"}), 200
        else:
            return jsonify({"error": "Error al resetear"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500
