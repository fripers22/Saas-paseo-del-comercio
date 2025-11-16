"""
Controller para gestión de productos
"""

from src import db
from ..models.product_model import Producto
from ..models.product_image_model import ProductoImagen
from ..utils.image_processor import guardar_imagen_optimizada, validar_formato_imagen
from flask_login import current_user
import os


def crear_producto(data, imagenes_files=None, tienda_id=None):
    """
    Crea un nuevo producto con sus imágenes (opcionales en creación)
    
    Args:
        data: Diccionario con datos del producto
        imagenes_files: Lista de archivos de imágenes (opcional, se pueden agregar después)
        tienda_id: ID de la tienda (opcional, usa la tienda del current_user si no se proporciona)
    
    Returns:
        Producto: Objeto producto creado o None si hay error
    """
    try:
        # Validar imágenes si se proporcionan
        if imagenes_files:
            if len(imagenes_files) < 2:
                raise ValueError("Si agregas imágenes, se requieren mínimo 2")
            
            if len(imagenes_files) > 5:
                raise ValueError("Máximo 5 imágenes permitidas")
        
        # Obtener tienda - usar tienda_id si se proporciona, sino obtener del usuario actual
        from ..models.store_model import Tienda
        
        if tienda_id:
            tienda = Tienda.query.get(tienda_id)
        else:
            tienda = Tienda.query.filter_by(usuario_id=current_user.id_usuario).first()
        
        if not tienda:
            raise ValueError("El usuario no tiene una tienda creada")
        
        # Crear producto
        nuevo_producto = Producto()
        nuevo_producto.tienda_id = tienda.tienda_id
        nuevo_producto.nombre = data.get('nombre')
        nuevo_producto.descripcion = data.get('descripcion')
        nuevo_producto.descripcion_altura = int(data.get('descripcion_altura', 500))  # Altura del editor
        nuevo_producto.precio = float(data.get('precio'))
        nuevo_producto.categoria_producto = data.get('categoria_producto')
        
        # Campos de descuento
        tiene_descuento = data.get('tiene_descuento', 'false')
        nuevo_producto.tiene_descuento = tiene_descuento in ['true', 'True', True, '1', 1]
        
        precio_original = data.get('precio_original')
        if precio_original is not None and precio_original != '' and nuevo_producto.tiene_descuento:
            try:
                nuevo_producto.precio_original = float(precio_original)
            except (ValueError, TypeError):
                nuevo_producto.precio_original = None
        else:
            nuevo_producto.precio_original = None
        
        # Campos opcionales - mapear envio_gratis a tiene_envio
        tiene_envio = data.get('tiene_envio') or data.get('envio_gratis', 'false')
        nuevo_producto.tiene_envio = tiene_envio in ['true', 'True', True, '1', 1]
        
        # Precio de envío (solo si tiene_envio es True)
        precio_envio = data.get('precio_envio')
        if precio_envio is not None and precio_envio != '':
            try:
                nuevo_producto.precio_envio = float(precio_envio) if nuevo_producto.tiene_envio else None
            except (ValueError, TypeError):
                nuevo_producto.precio_envio = None
        else:
            nuevo_producto.precio_envio = None
        
        stock_disponible = data.get('stock_disponible', 'true')
        nuevo_producto.stock_disponible = stock_disponible in ['true', 'True', True, '1', 1]
        
        cantidad = data.get('cantidad_disponible')
        nuevo_producto.cantidad_disponible = int(cantidad) if cantidad else None
        
        nuevo_producto.estado = data.get('estado', 'activo')
        
        # Campos específicos por categoría (opcionales)
        nuevo_producto.talla = data.get('talla')
        nuevo_producto.color = data.get('color')
        nuevo_producto.material = data.get('material')
        nuevo_producto.marca = data.get('marca')
        nuevo_producto.modelo = data.get('modelo')
        nuevo_producto.peso = data.get('peso')
        nuevo_producto.dimensiones = data.get('dimensiones')
        nuevo_producto.garantia = data.get('garantia')
        
        # Fecha de vencimiento
        fecha_venc = data.get('fecha_vencimiento')
        if fecha_venc:
            from datetime import datetime
            try:
                nuevo_producto.fecha_vencimiento = datetime.strptime(fecha_venc, '%Y-%m-%d').date()
            except ValueError:
                nuevo_producto.fecha_vencimiento = None
        
        nuevo_producto.ingredientes = data.get('ingredientes')
        nuevo_producto.edad_recomendada = data.get('edad_recomendada')
        nuevo_producto.autor = data.get('autor')
        nuevo_producto.editorial = data.get('editorial')
        nuevo_producto.isbn = data.get('isbn')
        
        # Guardar para obtener ID
        db.session.add(nuevo_producto)
        db.session.flush()
        
        # Procesar imágenes si se proporcionan
        if imagenes_files:
            folder_base = os.path.join('static', 'productos', str(nuevo_producto.producto_id))
            
            for idx, imagen_file in enumerate(imagenes_files):
                if not validar_formato_imagen(imagen_file.filename):
                    continue
                
                # Guardar imagen optimizada
                nombre_archivo = f"producto_{nuevo_producto.producto_id}_img{idx+1}"
                ruta = guardar_imagen_optimizada(imagen_file, 'producto', folder_base, nombre_archivo)
                
                # Crear registro de imagen
                producto_imagen = ProductoImagen()
                producto_imagen.producto_id = nuevo_producto.producto_id
                producto_imagen.url_imagen = ruta
                producto_imagen.es_principal = (idx == 0)  # Primera imagen es principal
                producto_imagen.orden = idx
                
                db.session.add(producto_imagen)
        
        db.session.commit()
        return nuevo_producto
        
    except Exception as e:
        db.session.rollback()
        print(f"Error crear producto: {e}")
        import traceback
        traceback.print_exc()
        return None


def obtener_producto(producto_id: int):
    """Obtiene un producto por ID con sus imágenes"""
    return Producto.query.get(producto_id)


def listar_productos_tienda(tienda_id: int):
    """Lista todos los productos de una tienda"""
    return Producto.query.filter_by(tienda_id=tienda_id).all()


def listar_productos_por_categoria(categoria: str, excluir_id: int = None, limite: int = 4):
    """
    Lista productos de una categoría específica
    
    Args:
        categoria: Categoría del producto
        excluir_id: ID del producto a excluir (opcional)
        limite: Número máximo de productos a retornar
    
    Returns:
        Lista de productos aleatorios de la categoría
    """
    import random
    
    query = Producto.query.filter_by(categoria_producto=categoria)
    
    if excluir_id:
        query = query.filter(Producto.producto_id != excluir_id)
    
    productos = query.all()
    
    # Retornar productos aleatorios hasta el límite
    if len(productos) > limite:
        return random.sample(productos, limite)
    
    return productos


def actualizar_producto(producto_id: int, data):
    """
    Actualiza los datos de un producto
    
    Args:
        producto_id: ID del producto
        data: Diccionario con campos a actualizar
    
    Returns:
        Producto: Producto actualizado o None si hay error
    """
    try:
        producto = Producto.query.get(producto_id)
        if not producto:
            return None
        
        # Actualizar solo campos proporcionados
        if 'nombre' in data:
            producto.nombre = data['nombre']
        if 'descripcion' in data:
            producto.descripcion = data['descripcion']
        if 'descripcion_altura' in data:
            producto.descripcion_altura = int(data['descripcion_altura'])
        if 'precio' in data:
            producto.precio = float(data['precio'])
        if 'categoria_producto' in data:
            producto.categoria_producto = data['categoria_producto']
        
        # Campos de descuento
        if 'tiene_descuento' in data:
            tiene_desc = data['tiene_descuento']
            producto.tiene_descuento = tiene_desc in ['true', 'True', True, '1', 1]
        if 'precio_original' in data:
            precio_orig = data['precio_original']
            if precio_orig is not None and precio_orig != '':
                try:
                    producto.precio_original = float(precio_orig)
                except (ValueError, TypeError):
                    producto.precio_original = None
            else:
                producto.precio_original = None
        
        if 'tiene_envio' in data:
            tiene_envio = data['tiene_envio']
            producto.tiene_envio = tiene_envio in ['true', 'True', True, '1', 1]
        if 'stock_disponible' in data:
            stock = data['stock_disponible']
            producto.stock_disponible = stock in ['true', 'True', True, '1', 1]
        if 'cantidad_disponible' in data:
            cantidad = data['cantidad_disponible']
            producto.cantidad_disponible = int(cantidad) if cantidad else None
        if 'estado' in data:
            producto.estado = data['estado']
        
        # Campos específicos por categoría
        if 'talla' in data:
            producto.talla = data['talla']
        if 'color' in data:
            producto.color = data['color']
        if 'material' in data:
            producto.material = data['material']
        if 'marca' in data:
            producto.marca = data['marca']
        if 'modelo' in data:
            producto.modelo = data['modelo']
        if 'peso' in data:
            producto.peso = data['peso']
        if 'dimensiones' in data:
            producto.dimensiones = data['dimensiones']
        if 'garantia' in data:
            producto.garantia = data['garantia']
        if 'fecha_vencimiento' in data:
            from datetime import datetime
            fecha_venc = data['fecha_vencimiento']
            if fecha_venc:
                try:
                    producto.fecha_vencimiento = datetime.strptime(fecha_venc, '%Y-%m-%d').date()
                except ValueError:
                    producto.fecha_vencimiento = None
        if 'ingredientes' in data:
            producto.ingredientes = data['ingredientes']
        if 'edad_recomendada' in data:
            producto.edad_recomendada = data['edad_recomendada']
        if 'autor' in data:
            producto.autor = data['autor']
        if 'editorial' in data:
            producto.editorial = data['editorial']
        if 'isbn' in data:
            producto.isbn = data['isbn']
        
        db.session.commit()
        return producto
        
    except Exception as e:
        db.session.rollback()
        print(f"Error actualizar producto: {e}")
        return None


def eliminar_producto(producto_id: int):
    """
    Elimina un producto y sus imágenes
    
    Returns:
        bool: True si se eliminó correctamente
    """
    try:
        producto = Producto.query.get(producto_id)
        if not producto:
            return False
        
        # Eliminar archivos de imágenes del sistema
        for imagen in producto.imagenes:
            try:
                if os.path.exists(imagen.url_imagen):
                    os.remove(imagen.url_imagen)
            except Exception as e:
                print(f"Error eliminando archivo: {e}")
        
        # Eliminar de BD (cascade eliminará las imágenes)
        db.session.delete(producto)
        db.session.commit()
        return True
        
    except Exception as e:
        db.session.rollback()
        print(f"Error eliminar producto: {e}")
        return False


def agregar_imagenes_producto(producto_id: int, imagenes_files):
    """
    Agrega más imágenes a un producto existente
    Respeta el límite de 5 imágenes totales
    
    Returns:
        list: Lista de imágenes agregadas
    """
    try:
        producto = Producto.query.get(producto_id)
        if not producto:
            return None
        
        # Verificar límite
        imagenes_actuales = len(producto.imagenes)
        espacios_disponibles = 5 - imagenes_actuales
        
        if espacios_disponibles <= 0:
            raise ValueError("El producto ya tiene el máximo de 5 imágenes")
        
        imagenes_agregadas = []
        folder_base = os.path.join('static', 'productos', str(producto_id))
        orden_inicial = imagenes_actuales
        
        for idx, imagen_file in enumerate(imagenes_files[:espacios_disponibles]):
            if not validar_formato_imagen(imagen_file.filename):
                continue
            
            nombre_archivo = f"producto_{producto_id}_img{orden_inicial + idx + 1}"
            ruta = guardar_imagen_optimizada(imagen_file, 'producto', folder_base, nombre_archivo)
            
            producto_imagen = ProductoImagen()
            producto_imagen.producto_id = producto_id
            producto_imagen.url_imagen = ruta
            producto_imagen.es_principal = False
            producto_imagen.orden = orden_inicial + idx
            
            db.session.add(producto_imagen)
            imagenes_agregadas.append(producto_imagen)
        
        db.session.commit()
        return imagenes_agregadas
        
    except Exception as e:
        db.session.rollback()
        print(f"Error agregar imágenes: {e}")
        return None


def eliminar_imagen_producto(imagen_id: int):
    """Elimina una imagen específica de un producto"""
    try:
        imagen = ProductoImagen.query.get(imagen_id)
        if not imagen:
            return False
        
        # No permitir eliminar si solo quedan 2 imágenes
        producto = imagen.producto
        if len(producto.imagenes) <= 2:
            raise ValueError("El producto debe tener mínimo 2 imágenes")
        
        # Eliminar archivo
        if os.path.exists(imagen.url_imagen):
            os.remove(imagen.url_imagen)
        
        db.session.delete(imagen)
        db.session.commit()
        return True
        
    except Exception as e:
        db.session.rollback()
        print(f"Error eliminar imagen: {e}")
        return False
