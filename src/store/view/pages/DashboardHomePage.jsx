// ...eliminado, ya que se importa abajo...
import DashboardStats from "../components/DashboardStats";
import "../components/DashboardStats.css";
import SellerProductsGrid, { SearchProvider } from "../components/SellerProductsGrid";
import "../components/ProductActions.css";
import React, { useState } from "react";

const initialProducts = [
  {
    id: 1,
    name: "Zapatos Urbanos",
    price: 120000,
    image: "/public/assets/IconsButtonsHome/ropa.avif",
    rating: 4.5,
    reviewCount: 12,
    description: "Zapatos cómodos y modernos para uso diario."
  },
  {
    id: 2,
    name: "Silla de Oficina",
    price: 250000,
    image: "/public/assets/IconsButtonsHome/muebles.avif",
    rating: 4.8,
    reviewCount: 8,
    description: "Silla ergonómica para largas jornadas de trabajo."
  },
  {
    id: 3,
    name: "Juguete Educativo",
    price: 45000,
    image: "/public/assets/IconsButtonsHome/juguetes.avif",
    rating: 4.2,
    reviewCount: 5,
    description: "Juguete didáctico para estimular la creatividad."
  }
];

const initialForm = {
  name: "",
  price: "",
  image: "",
  description: "",
};

function AddProductModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({
    name: "",
    price: "",
    image: "",
    imageUrl: "",
    description: "",
    category: "",
    stock: ""
  });
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const handleChange = e => {
    const { name, value, files } = e.target;
    if (name === "image" && files && files[0]) {
      const file = files[0];
      setForm(f => ({ ...f, image: file, imageUrl: "" }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    } else if (name === "imageUrl") {
      setForm(f => ({ ...f, imageUrl: value, image: "" }));
      setImagePreview(value);
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const validate = () => {
    if (!form.name || !form.price || (!form.image && !form.imageUrl) || !form.category || !form.stock) {
      return "Todos los campos son obligatorios.";
    }
    if (isNaN(form.price) || Number(form.price) <= 0) {
      return "El precio debe ser un número positivo.";
    }
    if (isNaN(form.stock) || Number(form.stock) < 0) {
      return "El stock debe ser un número mayor o igual a 0.";
    }
    return "";
  };

  const handleSubmit = e => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    let imageUrl = "";
    if (form.image && typeof form.image !== "string") {
      imageUrl = imagePreview;
    } else if (form.imageUrl) {
      imageUrl = form.imageUrl;
    }
    onAdd({
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      image: imageUrl,
      id: Date.now(),
      rating: 0,
      reviewCount: 0
    });
    setForm({ name: "", price: "", image: "", imageUrl: "", description: "", category: "", stock: "" });
    setImagePreview("");
    onClose();
  };

  if (!open) return null;
  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal" onClick={e => e.stopPropagation()}>
        <button className="product-modal-close" onClick={onClose}>&times;</button>
        <h2 style={{ marginBottom: '1rem' }}>Agregar producto</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label className="add-product-form-label" htmlFor="name">Nombre</label>
          <input id="name" name="name" className="add-product-form-input" placeholder="Nombre" value={form.name} onChange={handleChange} />

          <label className="add-product-form-label" htmlFor="price">Precio</label>
          <input id="price" name="price" className="add-product-form-input" type="number" placeholder="Precio" value={form.price} onChange={handleChange} min="1" />

          <label className="add-product-form-label" htmlFor="stock">Stock</label>
          <input id="stock" name="stock" className="add-product-form-input" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} min="0" />

          <label className="add-product-form-label" htmlFor="category">Categoría</label>
          <select id="category" name="category" className="add-product-form-select" value={form.category} onChange={handleChange}>
            <option value="">Selecciona categoría</option>
            <option value="Ropa">Ropa</option>
            <option value="Muebles">Muebles</option>
            <option value="Juguetes">Juguetes</option>
            <option value="Tecnología">Tecnología</option>
            <option value="Salud">Salud</option>
            <option value="Servicios">Servicios</option>
            <option value="Otros">Otros</option>
          </select>

          <label className="add-product-form-label" htmlFor="image">Imagen (archivo)</label>
          <input id="image" name="image" className="add-product-form-input" type="file" accept="image/*" onChange={handleChange} />

          <label className="add-product-form-label" htmlFor="imageUrl">Imagen (URL)</label>
          <input id="imageUrl" name="imageUrl" className="add-product-form-input" type="url" placeholder="https://ejemplo.com/imagen.jpg" value={form.imageUrl} onChange={handleChange} />

          {imagePreview && (
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
              <img src={imagePreview} alt="Vista previa" className="add-product-form-img-preview" style={{ maxWidth: '220px', maxHeight: '180px', objectFit: 'contain' }} />
            </div>
          )}

          <label className="add-product-form-label" htmlFor="description">Descripción</label>
          <textarea id="description" name="description" className="add-product-form-textarea" placeholder="Descripción" value={form.description} onChange={handleChange} />

          {error && <div style={{ color: "red", fontWeight: 500 }}>{error}</div>}
          <button type="submit" className="add-product-form-btn">
            Guardar producto
          </button>
        </form>
      </div>
    </div>
  );
}

const DashboardHomePage = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [stats, setStats] = useState({
    productViewers: 0,
    totalViews: 0,
    mostViewedProduct: products.length ? products[0].name : ""
  });
  const [productClicks, setProductClicks] = useState({});

  const handleAddProduct = product => setProducts(p => [...p, product]);
  const handleEditProduct = updated => setProducts(p => p.map(prod => prod.id === updated.id ? { ...prod, ...updated } : prod));
  const handleDeleteProduct = id => {
    setProducts(p => p.filter(prod => prod.id !== id));
    setProductClicks(clicks => {
      const copy = { ...clicks };
      delete copy[id];
      return copy;
    });
  };

  // Cuando se hace click en un producto, actualiza estadísticas
  const handleProductClick = (product) => {
    setProductClicks(clicks => {
      const newClicks = { ...clicks, [product.id]: (clicks[product.id] || 0) + 1 };
      // Calcular el producto más visto
      let mostViewedId = Object.keys(newClicks).reduce((maxId, id) => newClicks[id] > (newClicks[maxId] || 0) ? id : maxId, Object.keys(newClicks)[0]);
      let mostViewedProduct = products.find(p => p.id === Number(mostViewedId));
      setStats({
        productViewers: newClicks[product.id],
        totalViews: Object.values(newClicks).reduce((a, b) => a + b, 0),
        mostViewedProduct: mostViewedProduct ? mostViewedProduct.name : ""
      });
      return newClicks;
    });
  };

  return (
    <SearchProvider value={search}>
      <DashboardStats stats={stats} />
      <h1 style={{ color: '#fff', marginTop: '2rem' }}>Dashboard Vendedor</h1>
      <section style={{ marginTop: '2.5rem', background: '#232323', borderRadius: '12px', padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 700 }}>Tus productos</h2>
          <button className="product-action-btn" style={{ background: '#1976d2', color: '#fff' }} onClick={() => setModalOpen(true)}>
            + Agregar producto
          </button>
        </div>
        <div>
          <SellerProductsGrid
            products={products}
            onEditProduct={handleEditProduct}
            onDeleteProduct={handleDeleteProduct}
            onProductClick={handleProductClick}
          />
        </div>
      </section>
      <AddProductModal open={modalOpen} onClose={() => setModalOpen(false)} onAdd={handleAddProduct} />
    </SearchProvider>
  );
};

export default DashboardHomePage;
