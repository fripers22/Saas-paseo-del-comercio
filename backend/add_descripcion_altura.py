"""
Script para agregar el campo descripcion_altura a la tabla producto
"""
from src import create_app, db

app = create_app()

with app.app_context():
    try:
        # Verificar si la columna ya existe
        result = db.session.execute(db.text("""
            SELECT COUNT(*) as count
            FROM information_schema.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'producto' 
            AND COLUMN_NAME = 'descripcion_altura';
        """))
        
        exists = result.fetchone()[0] > 0
        
        if exists:
            print("ℹ️  El campo 'descripcion_altura' ya existe en la tabla producto")
        else:
            # Agregar columna descripcion_altura con valor por defecto
            db.session.execute(db.text("""
                ALTER TABLE producto 
                ADD COLUMN descripcion_altura INTEGER DEFAULT 500;
            """))
            
            db.session.commit()
            print("✅ Campo 'descripcion_altura' agregado exitosamente a la tabla producto")
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error al agregar campo: {e}")
