"""
Script para agregar campos de descuento al modelo Producto
"""
from sqlalchemy import create_engine, text
import os

# Obtener credenciales de la base de datos
DB_USER = os.getenv('DB_USER', 'user')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'password')
DB_HOST = os.getenv('DB_HOST', 'db')
DB_PORT = os.getenv('DB_PORT', '3306')
DB_NAME = os.getenv('DB_NAME', 'tiendas_db')

# Crear conexión
DATABASE_URL = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
engine = create_engine(DATABASE_URL)

def agregar_campos_descuento():
    """Agregar campos tiene_descuento y precio_original a la tabla producto"""
    
    campos = [
        {
            'nombre': 'tiene_descuento',
            'sql': 'ALTER TABLE producto ADD COLUMN tiene_descuento BOOLEAN DEFAULT FALSE AFTER precio'
        },
        {
            'nombre': 'precio_original',
            'sql': 'ALTER TABLE producto ADD COLUMN precio_original DECIMAL(10, 2) NULL AFTER tiene_descuento'
        }
    ]
    
    with engine.connect() as connection:
        for campo in campos:
            try:
                print(f"Agregando campo '{campo['nombre']}'...")
                connection.execute(text(campo['sql']))
                connection.commit()
                print(f"✓ Campo '{campo['nombre']}' agregado exitosamente")
            except Exception as e:
                error_str = str(e)
                if 'Duplicate column name' in error_str:
                    print(f"⚠ El campo '{campo['nombre']}' ya existe, se omite")
                else:
                    print(f"✗ Error al agregar '{campo['nombre']}': {e}")
    
    print("\n✓ Proceso completado")

if __name__ == '__main__':
    agregar_campos_descuento()
