"""Script para ejecutar migraciones de Alembic"""
from main import app
from alembic.config import Config
from alembic import command
import os

def run_migrations():
    """Ejecuta las migraciones de Alembic"""
    with app.app_context():
        # Configurar Alembic
        alembic_cfg = Config(os.path.join(os.path.dirname(__file__), "migrations", "alembic.ini"))
        alembic_cfg.set_main_option("script_location", os.path.join(os.path.dirname(__file__), "migrations"))
        
        # Ejecutar upgrade a head
        command.upgrade(alembic_cfg, "head")
        print("✅ Migraciones aplicadas exitosamente")

if __name__ == "__main__":
    run_migrations()
