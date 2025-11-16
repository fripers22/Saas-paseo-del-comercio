"""
Rutas para gestión de productos
"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from ..controllers import product_controller
from ..controllers.onboarding_controller import marcar_producto_creado


producto_bp = Blueprint("producto", __name__)


@producto_bp.route("/crear", methods=["POST"])
@login_required
def crear():
    """
    Crea un nuevo producto con imágenes
    Requiere: tienda_id, nombre, descripcion, precio, categoria_producto
    Opcional: tiene_envio, stock_disponible, cantidad_disponible
    Files: minimo 2 imágenes, máximo 5
    
    Soporta JSON (sin imágenes, se agregan después) o multipart/form-data (con imágenes)
    """
    try:
        # Soportar JSON y form-data
        if request.is_json:
            data = request.get_json()
            imagenes = []
        else:
            data = request.form.to_dict()
            imagenes = request.files.getlist('imagenes')
        
        # Si vienen imágenes, validar cantidad
        if imagenes:
            if len(imagenes) < 2:
                return jsonify({"error": "Se requieren mínimo 2 imágenes"}), 400
            if len(imagenes) > 5:
                return jsonify({"error": "Máximo 5 imágenes permitidas"}), 400
        
        producto = product_controller.crear_producto(data, imagenes if imagenes else None)
        
        if producto:
            # Solo marcar en onboarding si tiene las imágenes mínimas
            if imagenes and len(imagenes) >= 2:
                marcar_producto_creado(current_user.id_usuario)
            
            return jsonify({
                "mensaje": "Producto creado exitosamente",
                "producto": producto.to_dict(),
                "requiere_imagenes": len(imagenes) == 0
            }), 201
        else:
            return jsonify({"error": "Error al crear el producto"}), 400
            
    except Exception as e:
        print(f"Error en crear producto: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/<int:producto_id>", methods=["GET"])
def obtener(producto_id):
    """Obtiene un producto por ID"""
    try:
        producto = product_controller.obtener_producto(producto_id)
        
        if producto:
            return jsonify(producto.to_dict()), 200
        else:
            return jsonify({"error": "Producto no encontrado"}), 404
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/tienda/<int:tienda_id>", methods=["GET"])
def listar_por_tienda(tienda_id):
    """Lista todos los productos de una tienda"""
    try:
        productos = product_controller.listar_productos_tienda(tienda_id)
        
        return jsonify({
            "total": len(productos),
            "productos": [p.to_dict() for p in productos]
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/categoria/<string:categoria>", methods=["GET"])
def listar_por_categoria(categoria):
    """Lista productos por categoría, excluyendo opcionalmente un producto específico"""
    try:
        excluir_id = request.args.get('excluir', type=int)
        limite = request.args.get('limite', type=int, default=4)
        
        productos = product_controller.listar_productos_por_categoria(categoria, excluir_id, limite)
        
        return jsonify({
            "total": len(productos),
            "productos": [p.to_dict() for p in productos]
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/<int:producto_id>", methods=["PUT"])
@login_required
def actualizar(producto_id):
    """
    Actualiza un producto existente
    Solo puede actualizar el dueño de la tienda
    """
    try:
        data = request.form.to_dict()
        
        # Verificar propiedad
        producto = product_controller.obtener_producto(producto_id)
        if not producto:
            return jsonify({"error": "Producto no encontrado"}), 404
        
        if producto.tienda.usuario_id != current_user.id_usuario:
            return jsonify({"error": "No autorizado"}), 403
        
        producto_actualizado = product_controller.actualizar_producto(producto_id, data)
        
        if producto_actualizado:
            return jsonify({
                "mensaje": "Producto actualizado exitosamente",
                "producto": producto_actualizado.to_dict()
            }), 200
        else:
            return jsonify({"error": "Error al actualizar"}), 400
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/<int:producto_id>", methods=["DELETE"])
@login_required
def eliminar(producto_id):
    """
    Elimina un producto
    Solo puede eliminar el dueño de la tienda
    """
    try:
        producto = product_controller.obtener_producto(producto_id)
        if not producto:
            return jsonify({"error": "Producto no encontrado"}), 404
        
        if producto.tienda.usuario_id != current_user.id_usuario:
            return jsonify({"error": "No autorizado"}), 403
        
        if product_controller.eliminar_producto(producto_id):
            return jsonify({"mensaje": "Producto eliminado exitosamente"}), 200
        else:
            return jsonify({"error": "Error al eliminar"}), 400
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/<int:producto_id>/imagenes", methods=["POST"])
@login_required
def agregar_imagenes(producto_id):
    """
    Agrega más imágenes a un producto existente
    Máximo 5 imágenes totales
    """
    try:
        producto = product_controller.obtener_producto(producto_id)
        if not producto:
            return jsonify({"error": "Producto no encontrado"}), 404
        
        if producto.tienda.usuario_id != current_user.id_usuario:
            return jsonify({"error": "No autorizado"}), 403
        
        imagenes = request.files.getlist('imagenes')
        if not imagenes:
            return jsonify({"error": "No se proporcionaron imágenes"}), 400
        
        imagenes_agregadas = product_controller.agregar_imagenes_producto(producto_id, imagenes)
        
        if imagenes_agregadas:
            return jsonify({
                "mensaje": f"{len(imagenes_agregadas)} imágenes agregadas",
                "imagenes": [img.to_dict() for img in imagenes_agregadas]
            }), 200
        else:
            return jsonify({"error": "Error al agregar imágenes"}), 400
            
    except ValueError as ve:
        return jsonify({"error": str(ve)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@producto_bp.route("/imagen/<int:imagen_id>", methods=["DELETE"])
@login_required
def eliminar_imagen(imagen_id):
    """
    Elimina una imagen específica de un producto
    Mínimo 2 imágenes deben permanecer
    """
    try:
        # Aquí deberías verificar propiedad también
        if product_controller.eliminar_imagen_producto(imagen_id):
            return jsonify({"mensaje": "Imagen eliminada exitosamente"}), 200
        else:
            return jsonify({"error": "Error al eliminar imagen"}), 400
            
    except ValueError as ve:
        return jsonify({"error": str(ve)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500
