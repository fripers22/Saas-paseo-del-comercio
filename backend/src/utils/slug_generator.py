"""
Generador de slugs únicos para URLs amigables
"""

from slugify import slugify
from typing import Optional
import random
import string


def generar_slug_base(texto: str) -> str:
    """
    Genera un slug base desde un texto
    Ejemplo: "Mi Tienda Genial" -> "mi-tienda-genial"
    """
    return slugify(texto, max_length=100, word_boundary=True)


def generar_slug_unico(nombre: str, modelo, campo_slug: str = 'slug', exclude_id: Optional[int] = None) -> str:
    """
    Genera un slug único para una tienda
    Si el slug ya existe, agrega un sufijo numérico
    
    Args:
        nombre: Nombre de la tienda
        modelo: Modelo SQLAlchemy (ej: Tienda)
        campo_slug: Nombre del campo slug en el modelo
        exclude_id: ID a excluir de la búsqueda (para updates)
    
    Returns:
        str: Slug único
    """
    slug_base = generar_slug_base(nombre)
    slug = slug_base
    contador = 1
    
    while True:
        # Buscar si existe
        query = modelo.query.filter(getattr(modelo, campo_slug) == slug)
        
        if exclude_id:
            # Excluir el registro que estamos actualizando
            query = query.filter(getattr(modelo, modelo.__table__.primary_key.columns.keys()[0]) != exclude_id)
        
        existe = query.first()
        
        if not existe:
            return slug
        
        # Si existe, agregar número
        slug = f"{slug_base}-{contador}"
        contador += 1
        
        # Límite de seguridad
        if contador > 1000:
            # Agregar código aleatorio si hay muchos duplicados
            codigo = ''.join(random.choices(string.ascii_lowercase + string.digits, k=4))
            return f"{slug_base}-{codigo}"


def validar_slug_disponible(slug: str, modelo, campo_slug: str = 'slug', exclude_id: Optional[int] = None) -> bool:
    """
    Verifica si un slug está disponible
    
    Returns:
        bool: True si está disponible, False si ya existe
    """
    query = modelo.query.filter(getattr(modelo, campo_slug) == slug)
    
    if exclude_id:
        query = query.filter(getattr(modelo, modelo.__table__.primary_key.columns.keys()[0]) != exclude_id)
    
    return query.first() is None


def generar_slug_desde_id(nombre: str, id_objeto: int) -> str:
    """
    Genera un slug que incluye el ID para garantizar unicidad
    Ejemplo: "Mi Tienda" con ID 123 -> "mi-tienda-123"
    """
    slug_base = generar_slug_base(nombre)
    return f"{slug_base}-{id_objeto}"
