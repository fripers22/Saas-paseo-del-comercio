"""
Validadores con Pydantic para datos de entrada
"""

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import time


# ==================== TIENDA ====================

class TiendaCreateSchema(BaseModel):
    """Esquema para crear una tienda"""
    nombre: str = Field(..., min_length=3, max_length=100)
    descripcion: str = Field(..., min_length=10, max_length=500)
    categoria: str = Field(...)
    direccion: str = Field(..., min_length=5, max_length=255)
    latitud: float = Field(..., ge=-90, le=90)
    longitud: float = Field(..., ge=-180, le=180)
    contacto: str = Field(..., min_length=7, max_length=50)
    correo_electronico: EmailStr
    instagram: Optional[str] = Field(None, max_length=100)
    facebook: Optional[str] = Field(None, max_length=100)
    horario_apertura: str  # Formato "HH:MM"
    horario_cierre: str    # Formato "HH:MM"
    dias_activos: List[str] = Field(default_factory=list)
    tiene_entrega: bool = False
    radio_cobertura_km: Optional[float] = Field(None, ge=0, le=100)
    
    @validator('categoria')
    def validar_categoria(cls, v):
        categorias_permitidas = [
            'Restaurante', 'Electrónica', 'Sistemas', 'Librería', 
            'Ropa', 'Deportes', 'Otros'
        ]
        if v not in categorias_permitidas:
            raise ValueError(f'Categoría debe ser una de: {", ".join(categorias_permitidas)}')
        return v
    
    @validator('dias_activos')
    def validar_dias(cls, v):
        dias_permitidos = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
        for dia in v:
            if dia.lower() not in dias_permitidos:
                raise ValueError(f'Día inválido: {dia}')
        return [d.lower() for d in v]
    
    @validator('horario_apertura', 'horario_cierre')
    def validar_horario(cls, v):
        try:
            # Validar formato HH:MM
            parts = v.split(':')
            if len(parts) != 2:
                raise ValueError
            hour, minute = int(parts[0]), int(parts[1])
            if not (0 <= hour <= 23 and 0 <= minute <= 59):
                raise ValueError
        except:
            raise ValueError('Horario debe estar en formato HH:MM (00:00 a 23:59)')
        return v
    
    class Config:
        json_schema_extra = {
            "example": {
                "nombre": "Tienda de Ejemplo",
                "descripcion": "Una tienda genial con productos increíbles",
                "categoria": "Ropa",
                "direccion": "Calle 123 #45-67",
                "latitud": 7.119349,
                "longitud": -73.122742,
                "contacto": "3001234567",
                "correo_electronico": "tienda@example.com",
                "instagram": "tienda_ejemplo",
                "facebook": "tiendaejemplo",
                "horario_apertura": "08:00",
                "horario_cierre": "18:00",
                "dias_activos": ["lunes", "martes", "miércoles", "jueves", "viernes"],
                "tiene_entrega": True,
                "radio_cobertura_km": 5.0
            }
        }


class TiendaUpdateSchema(BaseModel):
    """Esquema para actualizar una tienda (todos los campos opcionales)"""
    nombre: Optional[str] = Field(None, min_length=3, max_length=100)
    descripcion: Optional[str] = Field(None, min_length=10, max_length=500)
    categoria: Optional[str] = None
    direccion: Optional[str] = Field(None, min_length=5, max_length=255)
    latitud: Optional[float] = Field(None, ge=-90, le=90)
    longitud: Optional[float] = Field(None, ge=-180, le=180)
    contacto: Optional[str] = Field(None, min_length=7, max_length=50)
    correo_electronico: Optional[EmailStr] = None
    instagram: Optional[str] = Field(None, max_length=100)
    facebook: Optional[str] = Field(None, max_length=100)
    horario_apertura: Optional[str] = None
    horario_cierre: Optional[str] = None
    dias_activos: Optional[List[str]] = None
    tiene_entrega: Optional[bool] = None
    radio_cobertura_km: Optional[float] = Field(None, ge=0, le=100)


# ==================== PRODUCTO ====================

class ProductoCreateSchema(BaseModel):
    """Esquema para crear un producto"""
    nombre: str = Field(..., min_length=3, max_length=200)
    descripcion: str = Field(..., min_length=10, max_length=500)
    precio: float = Field(..., gt=0)
    categoria_producto: str = Field(...)
    tiene_envio: bool = False
    stock_disponible: bool = True
    cantidad_disponible: Optional[int] = Field(None, ge=0)
    
    @validator('categoria_producto')
    def validar_categoria_producto(cls, v):
        categorias = [
            'Comida & Bebidas', 'Celulares & Accesorios', 'Computadores & Laptops',
            'Ropa Hombre', 'Ropa Mujer', 'Zapatos', 'Deportes', 'Libros & Revistas',
            'Artículos Escolares', 'Software & Servicios', 'Belleza & Cuidado Personal',
            'Hogar & Cocina', 'Otros'
        ]
        if v not in categorias:
            raise ValueError(f'Categoría debe ser una de: {", ".join(categorias)}')
        return v
    
    @validator('precio')
    def validar_precio(cls, v):
        if v <= 0:
            raise ValueError('El precio debe ser mayor a 0')
        # Redondear a 2 decimales
        return round(v, 2)
    
    class Config:
        json_schema_extra = {
            "example": {
                "nombre": "Camiseta Deportiva",
                "descripcion": "Camiseta de alta calidad para deportes",
                "precio": 45000.00,
                "categoria_producto": "Deportes",
                "tiene_envio": True,
                "stock_disponible": True,
                "cantidad_disponible": 10
            }
        }


class ProductoUpdateSchema(BaseModel):
    """Esquema para actualizar un producto"""
    nombre: Optional[str] = Field(None, min_length=3, max_length=200)
    descripcion: Optional[str] = Field(None, min_length=10, max_length=500)
    precio: Optional[float] = Field(None, gt=0)
    categoria_producto: Optional[str] = None
    tiene_envio: Optional[bool] = None
    stock_disponible: Optional[bool] = None
    cantidad_disponible: Optional[int] = Field(None, ge=0)
    estado: Optional[str] = None
    
    @validator('estado')
    def validar_estado(cls, v):
        if v and v not in ['activo', 'pausado', 'agotado']:
            raise ValueError('Estado debe ser: activo, pausado o agotado')
        return v
