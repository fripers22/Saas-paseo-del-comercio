"""agregar_campo_whatsapp_y_eliminar_campos_entrega

Revision ID: 7fd4406e9352
Revises: 66f054578f08
Create Date: 2025-11-08 16:16:11.819271

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '7fd4406e9352'
down_revision = '66f054578f08'
branch_labels = None
depends_on = None


def upgrade():
    # Agregar campo whatsapp (obligatorio)
    op.add_column('tienda', sa.Column('whatsapp', sa.String(length=50), nullable=True))
    
    # Eliminar campos de entrega
    op.drop_column('tienda', 'radio_cobertura_km')
    op.drop_column('tienda', 'tiene_entrega')
    
    # Hacer whatsapp obligatorio después de agregar valores por defecto
    # (por si hay datos existentes)
    op.execute("UPDATE tienda SET whatsapp = contacto WHERE whatsapp IS NULL")
    op.alter_column('tienda', 'whatsapp', nullable=False)


def downgrade():
    # Revertir cambios
    op.add_column('tienda', sa.Column('tiene_entrega', sa.Boolean(), default=False))
    op.add_column('tienda', sa.Column('radio_cobertura_km', sa.Float(), nullable=True))
    op.drop_column('tienda', 'whatsapp')
