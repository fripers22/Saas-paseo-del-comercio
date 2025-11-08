"""
Script para agregar manualmente el campo precio_envio a la tabla producto.
Ejecutar con: python migrate_precio_envio.py
"""

from main import app, db
from sqlalchemy import text

def agregar_precio_envio():
    """Agregar campo precio_envio a tabla producto"""
    with app.app_context():
        try:
            # Agregar columna precio_envio
            print("Agregando columna precio_envio...")
            db.session.execute(text("""
                ALTER TABLE producto 
                ADD COLUMN precio_envio DECIMAL(10,2) NULL
            """))
            
            db.session.commit()
            print("✓ Campo precio_envio agregado exitosamente")
            
        except Exception as e:
            db.session.rollback()
            print(f"Error: {e}")
            # Si el error es por columna duplicada, intentar verificar
            if "Duplicate column name" in str(e):
                print("La columna precio_envio ya existe en la tabla producto")
            else:
                raise

if __name__ == '__main__':
    agregar_precio_envio()
