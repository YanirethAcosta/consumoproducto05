import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import ProductoTabla from './ProductoTabla';
import AgregarProducto from './AgregarProducto'; // Import the AgregarProducto component
import './App.css';

function App() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarProductos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://localhost:3036/productos');
      
      console.log("API Response:", response); // Debug log
      
      // Check if response.data is an array
      if (Array.isArray(response.data)) {
        setProductos(response.data);
      } else if (response.data && Array.isArray(response.data.productos)) {
        // If the data is wrapped in an object with a 'productos' property
        setProductos(response.data.productos);
      } else if (response.data && typeof response.data === 'object') {
        // If response.data is an object but not the expected format
        console.warn("Unexpected API response format:", response.data);
        // Try to extract array if it exists in a property
        const possibleArrays = Object.values(response.data).filter(Array.isArray);
        if (possibleArrays.length > 0) {
          setProductos(possibleArrays[0]);
        } else {
          setError("Los datos recibidos no tienen el formato esperado");
          setProductos([]);
        }
      } else {
        setError("Los datos recibidos no tienen el formato esperado");
        setProductos([]);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
      setError(`Error al cargar productos: ${error.message}`);
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  // Add this function to test API connectivity
  const testApiConnection = async () => {
    try {
      const response = await axios.get('http://localhost:3036/productos');
      console.log('API test successful:', response);
      alert('Conexión con la API exitosa');
    } catch (error) {
      console.error('API test failed:', error);
      alert(`Error de conexión con la API: ${error.message}`);
    }
  };

  return (
    <Router>
      <div className="app">
        <header>
          <nav>
            <ul>
              <li>
                <Link to="/">Inicio</Link>
              </li>
              <li>
                <Link to="/productos">Productos</Link>
              </li>
              <li>
                <Link to="/agregar-producto">Agregar Producto</Link>
              </li>
              {/* Add this button for testing API */}
              <li>
                <button 
                  onClick={testApiConnection} 
                  style={{background: 'transparent', border: 'none', color: 'white'}}
                >
                  Probar API
                </button>
              </li>
            </ul>
          </nav>
        </header>

        <div className="container">
          <Routes>
            <Route path="/" element={
              <div className="welcome-section">
                <h1>Bienvenido al Sistema de Gestión de Productos</h1>
                <p>Utiliza la navegación para acceder a las diferentes secciones.</p>
              </div>
            } />
            <Route 
              path="/productos" 
              element={
                <div className="productos-section">
                  <h1>Gestión de Productos</h1>
                  <div className="actions-container">
                    <Link to="/agregar-producto" className="add-button">
                      Agregar Nuevo Producto
                    </Link>
                  </div>
                  {loading ? (
                    <p className="loading-message">Cargando productos...</p>
                  ) : error ? (
                    <div className="error-message">
                      <p>{error}</p>
                      <button onClick={cargarProductos}>Reintentar</button>
                    </div>
                  ) : (
                    <ProductoTabla productos={productos} reloadProductos={cargarProductos} />
                  )}
                </div>
              } 
            />
            {/* Add new route for adding products */}
            <Route 
              path="/agregar-producto" 
              element={
                <div className="add-producto-section">
                  <h1>Agregar Nuevo Producto</h1>
                  <AgregarProducto onProductoAgregado={cargarProductos} />
                </div>
              } 
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
