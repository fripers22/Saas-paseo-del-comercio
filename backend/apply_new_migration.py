#!/usr/bin/env python
"""Script para aplicar solo las migraciones nuevas"""

from src import create_app, db
from alembic import command
from alembic.config import Config
import sys

def stamp_and_upgrade():
    app = create_app()
    
    with app.app_context():
        alembic_cfg = Config('migrations/alembic.ini')
        alembic_cfg.set_main_option('script_location', 'migrations')
        
        # Marcar como aplicadas hasta la migración anterior a la nueva
        print("Marcando migraciones existentes como aplicadas...")
        command.stamp(alembic_cfg, '8c6403a5cc16')
        
        # Aplicar solo la nueva migración
        print("Aplicando nueva migración...")
        command.upgrade(alembic_cfg, 'head')
        
        print("✓ Migración completada exitosamente")

if __name__ == '__main__':
    try:
        stamp_and_upgrade()
    except Exception as e:
        print(f"❌ Error en migración: {e}")
        sys.exit(1)
