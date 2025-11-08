"""Script para aplicar migración manual de WhatsApp"""
from main import app, db

def apply_whatsapp_migration():
    """Aplica la migración para agregar whatsapp y eliminar campos de entrega"""
    with app.app_context():
        try:
            # 1. Agregar columna whatsapp (temporalmente nullable)
            print("➡️ Agregando columna whatsapp...")
            try:
                db.session.execute(db.text("ALTER TABLE tienda ADD COLUMN whatsapp VARCHAR(50) NULL"))
                db.session.commit()
                print("✅ Columna whatsapp agregada")
            except Exception as e:
                if "Duplicate column name" in str(e):
                    print("ℹ️ Columna whatsapp ya existe, continuando...")
                    db.session.rollback()
                else:
                    raise
            
            # 2. Copiar datos de contacto a whatsapp si whatsapp es NULL
            print("➡️ Copiando datos de contacto a whatsapp...")
            db.session.execute(db.text("UPDATE tienda SET whatsapp = contacto WHERE whatsapp IS NULL"))
            db.session.commit()
            print("✅ Datos copiados")
            
            # 3. Hacer whatsapp NOT NULL
            print("➡️ Haciendo whatsapp obligatorio...")
            try:
                db.session.execute(db.text("ALTER TABLE tienda MODIFY whatsapp VARCHAR(50) NOT NULL"))
                db.session.commit()
                print("✅ whatsapp es ahora obligatorio")
            except Exception as e:
                print(f"ℹ️  Columna whatsapp ya es obligatoria o error: {e}")
                db.session.rollback()
            
            # 4. Eliminar columnas de entrega si existen
            print("➡️ Eliminando columna tiene_entrega...")
            try:
                db.session.execute(db.text("ALTER TABLE tienda DROP COLUMN tiene_entrega"))
                db.session.commit()
                print("✅ Columna tiene_entrega eliminada")
            except Exception as e:
                if "check that it exists" in str(e) or "Can't DROP" in str(e):
                    print("ℹ️ Columna tiene_entrega no existe, continuando...")
                    db.session.rollback()
                else:
                    raise
            
            print("➡️ Eliminando columna radio_cobertura_km...")
            try:
                db.session.execute(db.text("ALTER TABLE tienda DROP COLUMN radio_cobertura_km"))
                db.session.commit()
                print("✅ Columna radio_cobertura_km eliminada")
            except Exception as e:
                if "check that it exists" in str(e) or "Can't DROP" in str(e):
                    print("ℹ️ Columna radio_cobertura_km no existe, continuando...")
                    db.session.rollback()
                else:
                    raise
            
            print("\n🎉 ¡Migración completada exitosamente!")
            
        except Exception as e:
            print(f"❌ Error durante la migración: {e}")
            db.session.rollback()
            raise

if __name__ == "__main__":
    apply_whatsapp_migration()
