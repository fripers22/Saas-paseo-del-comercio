#!/usr/bin/env python
"""Script para agregar campos específicos a la tabla producto"""

from src import create_app, db

def add_product_specific_fields():
    app = create_app()
    
    with app.app_context():
        # Lista de columnas a agregar
        columns_to_add = [
            ("talla", "ALTER TABLE producto ADD COLUMN talla VARCHAR(50) NULL"),
            ("color", "ALTER TABLE producto ADD COLUMN color VARCHAR(50) NULL"),
            ("material", "ALTER TABLE producto ADD COLUMN material VARCHAR(100) NULL"),
            ("marca", "ALTER TABLE producto ADD COLUMN marca VARCHAR(100) NULL"),
            ("modelo", "ALTER TABLE producto ADD COLUMN modelo VARCHAR(100) NULL"),
            ("peso", "ALTER TABLE producto ADD COLUMN peso VARCHAR(50) NULL"),
            ("dimensiones", "ALTER TABLE producto ADD COLUMN dimensiones VARCHAR(100) NULL"),
            ("garantia", "ALTER TABLE producto ADD COLUMN garantia VARCHAR(100) NULL"),
            ("fecha_vencimiento", "ALTER TABLE producto ADD COLUMN fecha_vencimiento DATE NULL"),
            ("ingredientes", "ALTER TABLE producto ADD COLUMN ingredientes TEXT NULL"),
            ("edad_recomendada", "ALTER TABLE producto ADD COLUMN edad_recomendada VARCHAR(50) NULL"),
            ("autor", "ALTER TABLE producto ADD COLUMN autor VARCHAR(200) NULL"),
            ("editorial", "ALTER TABLE producto ADD COLUMN editorial VARCHAR(200) NULL"),
            ("isbn", "ALTER TABLE producto ADD COLUMN isbn VARCHAR(50) NULL"),
        ]
        
        print("Agregando campos específicos a la tabla producto...")
        for col_name, sql in columns_to_add:
            try:
                db.session.execute(db.text(sql))
                print(f"✓ Agregada columna: {col_name}")
            except Exception as e:
                if "Duplicate column name" in str(e):
                    print(f"⚠ La columna '{col_name}' ya existe, omitiendo...")
                else:
                    print(f"❌ Error en columna '{col_name}': {str(e)[:100]}")
        
        db.session.commit()
        print("\n✓ Todos los campos han sido procesados")

if __name__ == '__main__':
    try:
        add_product_specific_fields()
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
