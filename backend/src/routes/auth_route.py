from flask import Blueprint, request, jsonify
from src.controllers.auth_controller import (
    validar_usuario,
    validar_correo,
    crear_usuario,
)
from flask_login import login_user, logout_user, login_required
from ..models.user_model import Usuario
from src import db

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    # Si es GET (redirección automática de Flask-Login), devolver mensaje apropiado
    if request.method == "GET":
        next_url = request.args.get('next', '/')
        return jsonify({
            "error": "No autenticado",
            "mensaje": "Debes iniciar sesión para acceder a este recurso",
            "next": next_url
        }), 401
    
    # Si es POST, procesar login normal
    data = request.get_json()
    
    try:
        usuario = validar_usuario(email=data.get("email"), password=data.get("password"))

        if usuario:
            # remember=True mantiene la sesión activa durante REMEMBER_COOKIE_DURATION (30 días)
            login_user(usuario, remember=True)
            return jsonify(
                {
                    "mensaje": "Login exitoso",
                    "usuario": {
                        "id_usuario": usuario.id_usuario,
                        "username": usuario.username,
                        "email": usuario.email,
                        "rol_id": usuario.rol_id,
                    },
                }
            ), 200

        return jsonify({"error": "Contraseña incorrecta"}), 401
    except Exception as e:
        error_msg = str(e)
        if "no existe" in error_msg.lower():
            return jsonify({"error": "El usuario no existe"}), 404
        return jsonify({"error": "Credenciales inválidas"}), 401


@auth_bp.route("/registro", methods=["POST"])
def registro():
    data = request.get_json()
    
    print(f"📥 [Registro] Datos recibidos: {data}")

    existe = validar_correo(correo=data.get("email"))
    if existe:
        print(f"⚠️ [Registro] Usuario ya existe: {data.get('email')}")
        return jsonify({"error": "El correo electrónico ya está registrado"}), 400

    print(f"🔄 [Registro] Creando usuario...")
    nuevo_usuario = crear_usuario(
        username=data.get("username"),
        email=data.get("email"),
        password=data.get("password"),
        telefono=data.get("telefono"),
    )

    if nuevo_usuario:
        # remember=True mantiene la sesión activa durante REMEMBER_COOKIE_DURATION (30 días)
        login_user(nuevo_usuario, remember=True)
        
        return jsonify(
            {
                "mensaje": "Usuario registrado exitosamente",
                "usuario": {
                    "id_usuario": nuevo_usuario.id_usuario,
                    "username": nuevo_usuario.username,
                    "email": nuevo_usuario.email,
                    "rol_id": nuevo_usuario.rol_id,
                },
            }
        ), 201
    
    return jsonify({"error": "Error al crear usuario"}), 400


 


@auth_bp.route("/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    return jsonify({"mensaje": "Logout exitoso"}), 200


@auth_bp.route("/perfil", methods=["GET"])
@login_required
def perfil():
    from flask_login import current_user

    return jsonify(
        {
            "usuario": {
                "id_usuario": current_user.id_usuario,
                "username": current_user.username,
                "email": current_user.email,
                "rol_id": current_user.rol_id,
                "telefono": current_user.telefono,
            }
        }
    )
