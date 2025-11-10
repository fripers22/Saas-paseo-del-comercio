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
    
    print("\n" + "=" * 80)
    print("🌐 [Onboarding API] PETICIÓN RECIBIDA: POST /onboarding/completar-todo")
    print("=" * 80)
    print(f"👤 [Onboarding API] Usuario: {current_user.id_usuario} ({current_user.email})")
    
    try:
        print("📥 [Onboarding API] Paso 1: Obteniendo datos JSON del request...")
        data = request.get_json()
        
        if not data:
            print("❌ [Onboarding API] ERROR: No se recibieron datos en el request")
            return jsonify({"error": "No se recibieron datos"}), 400
        
        print(f"✅ [Onboarding API] Datos recibidos, keys: {list(data.keys())}")
        
        print("\n📋 [Onboarding API] Paso 2: Extrayendo datos de tienda y producto...")
        tienda_data = data.get('tienda_data')
        producto_data = data.get('producto_data')
        
        print(f"   🏪 [Onboarding API] tienda_data presente: {bool(tienda_data)}")
        print(f"   📦 [Onboarding API] producto_data presente: {bool(producto_data)}")
        
        if tienda_data:
            print(f"   🏪 [Onboarding API] tienda_data keys: {list(tienda_data.keys())}")
            print(f"   🏪 [Onboarding API] Nombre tienda: {tienda_data.get('nombre')}")
        
        if producto_data:
            print(f"   📦 [Onboarding API] producto_data keys: {list(producto_data.keys())}")
            print(f"   📦 [Onboarding API] Nombre producto: {producto_data.get('nombre')}")
        
        if not tienda_data or not producto_data:
            print("❌ [Onboarding API] ERROR: Faltan datos de tienda o producto")
            return jsonify({"error": "Se requieren datos de tienda y producto"}), 400
        
        # Procesar archivos si vienen como base64
        print("\n🖼️ [Onboarding API] Paso 3: Extrayendo imágenes base64...")
        fotoPerfil = data.get('foto_perfil_base64')
        fotoPortada = data.get('foto_portada_base64')
        imagenesProducto = data.get('imagenes_producto_base64', [])
        
        print(f"   📸 [Onboarding API] Foto perfil presente: {bool(fotoPerfil)}")
        if fotoPerfil:
            print(f"   📸 [Onboarding API] Foto perfil tamaño: {len(fotoPerfil)} caracteres")
        
        print(f"   📸 [Onboarding API] Foto portada presente: {bool(fotoPortada)}")
        if fotoPortada:
            print(f"   📸 [Onboarding API] Foto portada tamaño: {len(fotoPortada)} caracteres")
        
        print(f"   📸 [Onboarding API] Imágenes producto: {len(imagenesProducto)}")
        if imagenesProducto:
            for idx, img in enumerate(imagenesProducto):
                print(f"   📸 [Onboarding API] Imagen {idx+1} tamaño: {len(img) if img else 0} caracteres")
        
        # Llamar al controlador que maneja la transacción
        print(f"\n🔄 [Onboarding API] Paso 4: Llamando a completar_onboarding_completo...")
        resultado = onboarding_controller.completar_onboarding_completo(
            usuario_id=current_user.id_usuario,
            tienda_data=tienda_data,
            producto_data=producto_data,
            foto_perfil_base64=fotoPerfil,
            foto_portada_base64=fotoPortada,
            imagenes_producto_base64=imagenesProducto
        )
        
        if resultado:
            print("\n" + "=" * 80)
            print("✅ [Onboarding API] ONBOARDING COMPLETADO EXITOSAMENTE")
            print("=" * 80)
            print(f"✅ [Onboarding API] Tienda: {resultado.get('tienda')}")
            print(f"✅ [Onboarding API] Producto: {resultado.get('producto')}")
            
            response_data = {
                "mensaje": "Onboarding completado exitosamente",
                "tienda": resultado['tienda'].to_dict() if resultado.get('tienda') else None,
                "producto": resultado['producto'].to_dict() if resultado.get('producto') else None
            }
            
            print(f"📤 [Onboarding API] Enviando respuesta con status 200")
            print("=" * 80 + "\n")
            return jsonify(response_data), 200
        else:
            print("\n" + "=" * 80)
            print("❌ [Onboarding API] ERROR: El controlador retornó None")
            print("=" * 80 + "\n")
            return jsonify({"error": "Error al completar onboarding"}), 500
            
    except Exception as e:
        print("\n" + "=" * 80)
        print("❌ [Onboarding API] EXCEPCIÓN CAPTURADA")
        print("=" * 80)
        print(f"❌ [Onboarding API] Error: {e}")
        print(f"❌ [Onboarding API] Tipo: {type(e)}")
        import traceback
        print("\n📋 [Onboarding API] Stack trace completo:")
        traceback.print_exc()
        print("=" * 80 + "\n")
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
