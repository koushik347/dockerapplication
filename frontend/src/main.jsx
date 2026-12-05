import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', price: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadProducts() {
    setError('');
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Could not load products.');
      setProducts(await response.json());
    } catch (err) {
      setError(`${err.message} Check that the API and database containers are running.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadProducts(); }, []);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function addProduct(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.detail?.[0]?.msg || body.detail || 'Could not add product.');
      }
      setForm({ name: '', description: '', price: '' });
      setMessage('Product added successfully.');
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteProduct(id) {
    setMessage('');
    setError('');
    try {
      const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete product.');
      setMessage('Product deleted.');
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="eyebrow">DOCKER FULL-STACK PROJECT</div>
        <h1>Product Manager</h1>
        <p>Add, view and manage products with React, FastAPI and MySQL.</p>
        <div className="stack"><span>React</span><span>FastAPI</span><span>MySQL</span><span>Docker Compose</span></div>
      </header>

      <section className="content-grid">
        <section className="panel form-panel">
          <div className="section-heading"><div><div className="eyebrow">CATALOG</div><h2>Add a product</h2></div><span className="plus">+</span></div>
          <form onSubmit={addProduct}>
            <label>Product name<input name="name" value={form.name} onChange={updateField} placeholder="e.g. Wireless keyboard" required maxLength="120" /></label>
            <label>Description<textarea name="description" value={form.description} onChange={updateField} placeholder="A short product description" rows="4" maxLength="500" /></label>
            <label>Price (₹)<input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={updateField} placeholder="e.g. 1499" required /></label>
            <button className="primary" type="submit">Add product <span>→</span></button>
          </form>
          {message && <p className="notice success">{message}</p>}
          {error && <p className="notice error">{error}</p>}
        </section>

        <section className="panel list-panel">
          <div className="section-heading"><div><div className="eyebrow">YOUR INVENTORY</div><h2>Products <span className="count">{products.length}</span></h2></div><button className="refresh" onClick={loadProducts} aria-label="Refresh products">↻</button></div>
          {loading ? <p className="empty">Loading products…</p> : products.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">▤</div><h3>No products yet</h3><p>Add your first product using the form.</p></div>
          ) : (
            <div className="product-list">
              {products.map(product => (
                <article className="product" key={product.id}>
                  <div className="product-icon">{product.name.slice(0, 1).toUpperCase()}</div>
                  <div className="product-info"><h3>{product.name}</h3><p>{product.description || 'No description provided'}</p><strong>₹{Number(product.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
                  <button className="delete" onClick={() => deleteProduct(product.id)} aria-label={`Delete ${product.name}`} title="Delete product">×</button>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
      <footer>Data is stored in MySQL and persisted with a Docker volume.</footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
