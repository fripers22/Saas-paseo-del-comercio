"""agregar_campo_precio_envio_a_producto

Revision ID: 8c6403a5cc16
Revises: 7fd4406e9352
Create Date: 2025-11-08 16:55:22.897571

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '8c6403a5cc16'
down_revision = '7fd4406e9352'
branch_labels = None
depends_on = None


def upgrade():
    # Agregar columna precio_envio a la tabla producto
    op.add_column('producto', sa.Column('precio_envio', sa.Numeric(precision=10, scale=2), nullable=True))


def downgrade():
    # Eliminar columna precio_envio de la tabla producto
    op.drop_column('producto', 'precio_envio')
