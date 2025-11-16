from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

db = SQLAlchemy()
login_manager = LoginManager()

DB_HOST = os.environ.get("DB_HOST", "database")
DB_PORT = os.environ.get("DB_PORT", "3306")
DB_NAME = os.environ.get("DB_NAME", "pasaje_comercio")
DB_USER = os.environ.get("DB_USER", "app_user")
DB_PASSWORD = os.environ.get("DB_PASSWORD", "")

ADMIN_NAME = "Admin"
ADMIN_EMAIL = "admin@gestion.com"
ADMIN_PASS = "TSzxvDl1nQ"

if not DB_PASSWORD:
    raise ValueError("DB_PASSWORD no está definida en las variables de entorno")


def create_app():
    # El static_folder debe apuntar a /app/static (un nivel arriba del directorio src)
    import os
    static_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
    app = Flask(__name__, static_folder=static_path, static_url_path="/static")
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "3423423fd3")
    app.config["SQLALCHEMY_DATABASE_URI"] = (
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["DEBUG"] = True
    app.config["PROPAGATE_EXCEPTIONS"] = True  
    app.config["PRESERVE_CONTEXT_ON_EXCEPTION"] = False
    
    # Configuración de sesiones permanentes
    from datetime import timedelta
    app.config["REMEMBER_COOKIE_DURATION"] = timedelta(days=30)  # 30 días
    app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=30)  # 30 días
    app.config["SESSION_COOKIE_SECURE"] = False  # True en producción con HTTPS
    app.config["SESSION_COOKIE_HTTPONLY"] = True  # Protección contra XSS
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"  # Protección CSRF

    CORS(
        app,
        origins=["http://localhost:3000"],
        supports_credentials=True,
        methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Content-Type", "Authorization"],
    )
    db.init_app(app)

    @app.errorhandler(404)
    def error_404(error):
        return {"error": "Recurso no encontrado", "status": 404}, 404

    login_manager.init_app(app)
    login_manager.login_view = "auth.login"

    from .models.role_model import Rol
    from .models.user_model import Usuario
    from .models.store_model import Tienda
    from .models.store_rating_model import CalificacionTienda
    from .models.product_model import Producto
    from .models.product_image_model import ProductoImagen
    from .models.onboarding_model import OnboardingStatus

    @login_manager.user_loader
    def load_user(user_id):
        return Usuario.query.get(int(user_id))

    from .routes.auth_route import auth_bp
    from .routes.store_route import tienda_bp
    from .routes.product_route import producto_bp
    from .routes.onboarding_route import onboarding_bp
    from .routes.rating_route import rating_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(tienda_bp, url_prefix="/tienda")
    app.register_blueprint(producto_bp, url_prefix="/producto")
    app.register_blueprint(onboarding_bp, url_prefix="/onboarding")
    app.register_blueprint(rating_bp, url_prefix="/rating")

    with app.app_context():
        try:
            from sqlalchemy_utils import database_exists, create_database

            if not database_exists(app.config["SQLALCHEMY_DATABASE_URI"]):
                create_database(app.config["SQLALCHEMY_DATABASE_URI"])
                print("Base de datos MySQL creada")

            from .models.role_model import Rol  # ← PRIMERO la tabla referenciada
            from .models.user_model import Usuario

            db.create_all()
            create_initial_roles()
            create_admin()

        except Exception as e:
            print(f"Error inicializando base de datos: {e}")

    return app


def create_initial_roles():
    """Crear roles con autoflush deshabilitado"""
    try:
        from .models.role_model import Rol

        roles = ["Administrador", "Empleado", "Cliente"]

        with db.session.no_autoflush:
            for rol_nombre in roles:
                if not Rol.query.filter_by(nombre_rol=rol_nombre).first():
                    rol = Rol(nombre_rol=rol_nombre)
                    db.session.add(rol)

        print("✓ Roles iniciales creados")
    except Exception as e:
        db.session.rollback()
        print(f"✗ Error creando roles: {e}")


def create_admin():
    """Crear admin del sistema"""
    try:
        from .models.user_model import Usuario

        if Usuario.query.filter_by(email=ADMIN_EMAIL).first():
            print("✓ Admin ya existe")
            return

        admin = Usuario(
            username=ADMIN_NAME, email=ADMIN_EMAIL, password=ADMIN_PASS, rol_id=1
        )

        db.session.add(admin)
        db.session.commit()
        print("✓ Admin creado exitosamente")

    except Exception as e:
        db.session.rollback()
        print(f"✗ Error creando admin: {e}")
