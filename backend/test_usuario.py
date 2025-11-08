"""
Script para probar la creación de usuarios
"""

from src import db, create_app
from src.models.user_model import Usuario
from src.models.role_model import Rol

def probar_crear_usuario():
    """Prueba crear un usuario de prueba"""
    app = create_app()
    
    with app.app_context():
        try:
            # Verificar roles
            roles = Rol.query.all()
            print(f"📊 Roles disponibles: {len(roles)}")
            for rol in roles:
                print(f"  - {rol.id_rol}: {rol.nombre_rol}")
            
            # Intentar crear usuario
            print("\n🔄 Intentando crear usuario de prueba...")
            nuevo_usuario = Usuario()
            nuevo_usuario.username = "test_user"
            nuevo_usuario.email = "test@test.com"
            nuevo_usuario.password = "123456"
            nuevo_usuario.telefono = "3001234567"
            # rol_id debería ser 3 por defecto
            
            print(f"📝 Usuario antes de guardar:")
            print(f"  - username: {nuevo_usuario.username}")
            print(f"  - email: {nuevo_usuario.email}")
            print(f"  - telefono: {nuevo_usuario.telefono}")
            print(f"  - rol_id: {nuevo_usuario.rol_id}")
            
            db.session.add(nuevo_usuario)
            db.session.commit()
            
            print(f"\n✅ Usuario creado exitosamente!")
            print(f"  - ID: {nuevo_usuario.id_usuario}")
            print(f"  - Username: {nuevo_usuario.username}")
            print(f"  - Email: {nuevo_usuario.email}")
            print(f"  - Rol ID: {nuevo_usuario.rol_id}")
            
            # Limpiar
            print("\n🗑️ Eliminando usuario de prueba...")
            db.session.delete(nuevo_usuario)
            db.session.commit()
            print("✅ Usuario de prueba eliminado")
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ Error: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    probar_crear_usuario()
