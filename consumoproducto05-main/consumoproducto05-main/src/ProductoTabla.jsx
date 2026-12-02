import React, { useState } from "react";
import axios from "axios";
import EditarProducto from "./EditarProducto";

/**
 * @typedef {Object} Producto
 * @property {number} id
 * @property {string} producto
 * @property {number} valorUnitario
 * @property {number} peso
 * @property {string} proovedor 
 * 
 */

/**
 * @typedef {Object} ProductoTablaProps
 * @property {Producto[]} productos
 * @property {() => void} reloadProductos
 */

/**
 * @param {ProductoTablaProps} props
 */
const ProductoTabla = ({ productos, reloadProductos }) => {
    // Base64 encoded placeholder image - simple gray box with "No imagen" text
    const noImagePlaceholder = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2UwZTBlMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTIiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjNmQ2ZDZkIj5ObyBpbWFnZW48L3RleHQ+PC9zdmc+";
    
    const [productoEditando, setProductoEditando] = useState(null);
    const [imageLoadErrors, setImageLoadErrors] = useState({});

    //eliminar un producto
    const eliminarProducto = async (id) => {
        if (window.confirm("¿Está seguro de eliminar el producto?")) {
            try {
                await axios.delete(`http://localhost:3036/productos/${id}`);
                reloadProductos();
            } catch (error) {
                console.error("Error al eliminar el producto", error);
            }
        }
    }

    //editar un producto
    const editarProducto = (producto) => {
        setProductoEditando(producto);
    };

    const handleCancelEdit = () => {
        setProductoEditando(null);
    };

    const handleSaveEdit = () => {
        setProductoEditando(null);
        reloadProductos();
    };

    // Convertir productos a un array si no lo es para debug
    const productosArray = Array.isArray(productos) ? productos : [];
    

    // manejo de errores de carga de imagen
    const handleImageError = (productoId) => {
        setImageLoadErrors(prev => ({
            ...prev,
            [productoId]: true
        })); // Marcar el producto con error de carga de imagen
    };

    return (
        <div className="productos-table-container">
            {productos === null || productos === undefined ? (
                <p className="centered-message">No hay datos de productos disponibles.</p>
            ) : !Array.isArray(productos) ? (
                <p className="error-message">Error: Los datos de productos no tienen el formato esperado.</p>
            ) : productos.length === 0 ? (
                <p className="centered-message">No se encontraron productos.</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Imagen</th>
                            <th>Producto</th>
                            <th>Valor Unitario</th>
                            <th>Peso</th>
                            <th>Proveedor</th>
                            <th colSpan="2" className="actions-column">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productosArray.map((producto) => (
                            productoEditando && productoEditando.id === producto.id ? (
                                <EditarProducto 
                                    key={`editing-${producto.id}`}
                                    producto={producto}
                                    onSave={handleSaveEdit}
                                    onCancel={handleCancelEdit}
                                />
                            ) : (
                                <tr key={producto.id}>
                                    <td className="image-cell">
                                        {/* Imagen del producto */}
                                        <div className="product-image-container">
                                            <img 
                                                src={imageLoadErrors[producto.id] 
                                                    ? noImagePlaceholder 
                                                    : `http://localhost:3036/productos/${producto.id}/imagen`} 
                                                alt={producto.producto}
                                                onError={() => handleImageError(producto.id)}
                                                className="product-image"
                                            /> {/* Mostrar la imagen del producto o un marcador de posición */}
                                        </div>
                                    </td>
                                    <td>{producto.producto}</td>
                                    <td>${producto.valorUnitario?.toLocaleString('es-CO') || 'N/A'}</td>
                                    <td>{producto.peso ? `${producto.peso} kg` : 'N/A'}</td>
                                    <td>{producto.proovedor || 'N/A'}</td>
                                    <td className="action-cell">
                                        <button 
                                            className="edit-btn"
                                            onClick={() => editarProducto(producto)}
                                        >
                                            Editar
                                        </button>
                                    </td>
                                    <td className="action-cell">
                                        <button 
                                            className="delete-btn"
                                            onClick={() => eliminarProducto(producto.id)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            )
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default ProductoTabla;