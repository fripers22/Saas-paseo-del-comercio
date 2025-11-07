from flask import Blueprint, request, jsonify
from src.Controllers.tienda_controller import crear_tienda
from src.Models.tienda_model import Tienda

tienda_bp = Blueprint("tienda", __name__)

@tienda_bp.route("/crear", methods=["POST"])
def crear():
    data = request.form.to_dict()
    foto_file = request.files.get('foto_perfil')
    tienda = crear_tienda(data, foto_file)
    if tienda:
        return jsonify({
            "mensaje": "Tienda creada exitosamente",
            "tienda_id": tienda.tienda_id
        }), 201
    else:
        return jsonify({"error": "Error al crear la tienda"}), 400

@tienda_bp.route("/todas", methods=["GET"])
def listar_tiendas():
    tiendas = Tienda.query.all()
    resultado = []
    for tienda in tiendas:
        print(f"DEBUG TIENDA: id={tienda.tienda_id}, nombre={tienda.nombre}, direccion={tienda.direccion}, foto={tienda.foto_perfil_url}")
        resultado.append({
            "tienda_id": tienda.tienda_id,
            "nombre": tienda.nombre,
            "descripcion": tienda.descripcion,
            "categoria": tienda.categoria,
            "direccion": tienda.direccion,
            "latitud": tienda.latitud,
            "longitud": tienda.longitud,
            "contacto": tienda.contacto,
            "correo_electronico": tienda.correo_electronico,
            "horario_apertura": str(tienda.horario_apertura),
            "horario_cierre": str(tienda.horario_cierre),
            "foto_perfil_url": f"/static/tiendas/{tienda.nombre}_perfil.jpg" if tienda.foto_perfil_url else None
        })
    return jsonify(resultado)
