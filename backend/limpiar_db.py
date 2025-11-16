"""
Script para limpiar todas las tablas de la base de datos
Ejecutar con: docker exec -it pasajedelcomercio-backend-1 python limpiar_db.py
"""

from src import db, create_app
from src.models.user_model import Usuario
from src.models.role_model import Rol
from src.models.store_model import Tienda
from src.models.store_rating_model import CalificacionTienda
from src.models.product_model import Producto
from src.models.product_image_model import ProductoImagen
from src.models.onboarding_model import OnboardingStatus

def limpiar_base_datos():
    """Limpia todas las tablas de la base de datos excepto roles"""
    app = create_app()
    
    with app.app_context():
        try:
            print("🗑️ Iniciando limpieza de base de datos (excepto roles)...")
            
            # Deshabilitar foreign key checks temporalmente
            db.session.execute(db.text("SET FOREIGN_KEY_CHECKS = 0;"))
            
            # Limpiar tablas en orden inverso de dependencias
            print("  - Limpiando calificacion_tienda...")
            CalificacionTienda.query.delete()
            
            print("  - Limpiando producto_imagen...")
            ProductoImagen.query.delete()
            
            print("  - Limpiando producto...")
            Producto.query.delete()
            
            print("  - Limpiando onboarding_status...")
            OnboardingStatus.query.delete()
            
            print("  - Limpiando tienda...")
            Tienda.query.delete()
            
            print("  - Limpiando usuario...")
            Usuario.query.delete()
            
            # NO limpiar la tabla rol
            print("  - Tabla rol preservada ✓")
            
            # Commit de todos los cambios
            db.session.commit()
            
            # Rehabilitar foreign key checks
            db.session.execute(db.text("SET FOREIGN_KEY_CHECKS = 1;"))
            db.session.commit()
            
            print("✅ Base de datos limpiada exitosamente (roles preservados)!")
            
            # Verificar conteos
            print("\n📊 Verificando conteos:")
            print(f"  - Usuarios: {Usuario.query.count()}")
            print(f"  - Roles: {Rol.query.count()}")
            print(f"  - Tiendas: {Tienda.query.count()}")
            print(f"  - Productos: {Producto.query.count()}")
            print(f"  - Imágenes de productos: {ProductoImagen.query.count()}")
            print(f"  - Onboarding status: {OnboardingStatus.query.count()}")
            print(f"  - Calificaciones: {CalificacionTienda.query.count()}")
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ Error al limpiar base de datos: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    limpiar_base_datos()
