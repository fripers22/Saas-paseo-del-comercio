"""agregar_campos_especificos_productos

Revision ID: 9d7e42f1c890
Revises: 8c6403a5cc16
Create Date: 2025-11-13 20:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '9d7e42f1c890'
down_revision = '8c6403a5cc16'
branch_labels = None
depends_on = None


def upgrade():
    # Agregar campos específicos por categoría a la tabla producto
    op.add_column('producto', sa.Column('talla', sa.String(length=50), nullable=True))
    op.add_column('producto', sa.Column('color', sa.String(length=50), nullable=True))
    op.add_column('producto', sa.Column('material', sa.String(length=100), nullable=True))
    op.add_column('producto', sa.Column('marca', sa.String(length=100), nullable=True))
    op.add_column('producto', sa.Column('modelo', sa.String(length=100), nullable=True))
    op.add_column('producto', sa.Column('peso', sa.String(length=50), nullable=True))
    op.add_column('producto', sa.Column('dimensiones', sa.String(length=100), nullable=True))
    op.add_column('producto', sa.Column('garantia', sa.String(length=100), nullable=True))
    op.add_column('producto', sa.Column('fecha_vencimiento', sa.Date(), nullable=True))
    op.add_column('producto', sa.Column('ingredientes', sa.Text(), nullable=True))
    op.add_column('producto', sa.Column('edad_recomendada', sa.String(length=50), nullable=True))
    op.add_column('producto', sa.Column('autor', sa.String(length=200), nullable=True))
    op.add_column('producto', sa.Column('editorial', sa.String(length=200), nullable=True))
    op.add_column('producto', sa.Column('isbn', sa.String(length=50), nullable=True))


def downgrade():
    # Eliminar campos específicos de la tabla producto
    op.drop_column('producto', 'isbn')
    op.drop_column('producto', 'editorial')
    op.drop_column('producto', 'autor')
    op.drop_column('producto', 'edad_recomendada')
    op.drop_column('producto', 'ingredientes')
    op.drop_column('producto', 'fecha_vencimiento')
    op.drop_column('producto', 'garantia')
    op.drop_column('producto', 'dimensiones')
    op.drop_column('producto', 'peso')
    op.drop_column('producto', 'modelo')
    op.drop_column('producto', 'marca')
    op.drop_column('producto', 'material')
    op.drop_column('producto', 'color')
    op.drop_column('producto', 'talla')
