from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

from .user_model import Usuario
from .role_model import Rol
from .store_model import Tienda
from .store_rating_model import CalificacionTienda

__all__ = ['Base', 'Usuario', 'Rol', 'Tienda', 'CalificacionTienda']
