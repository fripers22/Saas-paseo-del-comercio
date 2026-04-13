const filtrosData = {
	categorias: [
		{ id: 1, nombre: 'Electronica', valor: 'electronica' },
		{ id: 2, nombre: 'Ropa', valor: 'ropa' },
		{ id: 3, nombre: 'Hogar', valor: 'hogar' },
		{ id: 4, nombre: 'Deportes', valor: 'deportes' },
		{ id: 5, nombre: 'Libros', valor: 'libros' },
		{ id: 6, nombre: 'Alimentos', valor: 'alimentos' },
		{ id: 7, nombre: 'Belleza', valor: 'belleza' },
		{ id: 8, nombre: 'Juguetes', valor: 'juguetes' },
		{ id: 9, nombre: 'Tecnologia', valor: 'tecnologia' },
		{ id: 10, nombre: 'Muebles', valor: 'muebles' }
	],
	precios: [
		{ id: 1, nombre: 'Menos de $50', min: 0, max: 50 },
		{ id: 2, nombre: '$50 - $100', min: 50, max: 100 },
		{ id: 3, nombre: '$100 - $200', min: 100, max: 200 },
		{ id: 4, nombre: 'Mas de $200', min: 200, max: Infinity }
	],
	ordenarPor: [
		{ id: 1, nombre: 'Precio: Menor a Mayor', valor: 'precio-asc' },
		{ id: 2, nombre: 'Precio: Mayor a Menor', valor: 'precio-desc' },
		{ id: 3, nombre: 'Nombre A-Z', valor: 'nombre-asc' },
		{ id: 4, nombre: 'Nombre Z-A', valor: 'nombre-desc' },
		{ id: 5, nombre: 'Mas Recientes', valor: 'fecha-desc' }
	],
	marcas: [
		{ id: 1, nombre: 'Samsung', valor: 'samsung' },
		{ id: 2, nombre: 'Apple', valor: 'apple' },
		{ id: 3, nombre: 'Sony', valor: 'sony' },
		{ id: 4, nombre: 'Nike', valor: 'nike' },
		{ id: 5, nombre: 'Adidas', valor: 'adidas' }
	],
	aplicarFiltros: (productos, filtros) => {
		return productos.filter((producto) => {
			if (filtros.categoria && producto.categoria !== filtros.categoria) {
				return false;
			}
			if (filtros.precioMin && producto.precio < filtros.precioMin) {
				return false;
			}
			if (filtros.precioMax && producto.precio > filtros.precioMax) {
				return false;
			}
			if (filtros.marca && producto.marca !== filtros.marca) {
				return false;
			}
			return true;
		});
	},
	ordenarProductos: (productos, criterio) => {
		const productosOrdenados = [...productos];
		switch (criterio) {
			case 'precio-asc':
				return productosOrdenados.sort((a, b) => a.precio - b.precio);
			case 'precio-desc':
				return productosOrdenados.sort((a, b) => b.precio - a.precio);
			case 'nombre-asc':
				return productosOrdenados.sort((a, b) => a.nombre.localeCompare(b.nombre));
			case 'nombre-desc':
				return productosOrdenados.sort((a, b) => b.nombre.localeCompare(a.nombre));
			case 'fecha-desc':
				return productosOrdenados.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
			default:
				return productosOrdenados;
		}
	}
};

export const getFiltroData = () => filtrosData;

export default getFiltroData;