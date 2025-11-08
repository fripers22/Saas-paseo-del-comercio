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
    """Limpia todas las tablas de la base de datos"""
    app = create_app()
    
    with app.app_context():
        try:
            print("🗑️ Iniciando limpieza de base de datos...")
            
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
            
            print("  - Limpiando rol...")
            Rol.query.delete()
            
            # Commit de todos los cambios
            db.session.commit()
            
            # Rehabilitar foreign key checks
            db.session.execute(db.text("SET FOREIGN_KEY_CHECKS = 1;"))
            db.session.commit()
            
            print("✅ Base de datos limpiada exitosamente!")
            
            # Resetear el autoincrement de la tabla rol
            print("\n🔄 Reseteando autoincrement de roles...")
            db.session.execute(db.text("ALTER TABLE rol AUTO_INCREMENT = 1;"))
            db.session.commit()
            
            # Recrear roles iniciales con IDs específicos (necesarios para crear usuarios)
            print("🔄 Recreando roles iniciales...")
            roles_data = [
                (1, "Administrador"),
                (2, "Empleado"),
                (3, "Cliente")
            ]
            for id_rol, nombre in roles_data:
                rol = Rol(id_rol=id_rol, nombre_rol=nombre)
                db.session.add(rol)
            db.session.commit()
            print("✅ Roles recreados con IDs correctos (1: Admin, 2: Empleado, 3: Cliente)")
            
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
