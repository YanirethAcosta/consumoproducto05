import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AgregarProducto = ({ onProductoAgregado }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        producto: "",
        valorUnitario: "",
        peso: "",
        proovedor: ""
    });
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorDetails, setErrorDetails] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === "valorUnitario" || name === "peso" ? 
                value === "" ? null : parseFloat(value) : value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            // Create preview URL
            const fileReader = new FileReader();
            fileReader.onloadend = () => {
                setPreviewImage(fileReader.result);
            };
            fileReader.readAsDataURL(file);
        }
    }; //manejar el cambio de imagen

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.producto) {
            alert("Por favor, ingrese el nombre del producto");
            return;
        }
        
        setIsSubmitting(true);
        setErrorDetails(null);
        
        try {
            // Preparar los datos para evitar enviar valores vacíos
            const productoData = {
                producto: formData.producto,
                valorUnitario: formData.valorUnitario || null,
                peso: formData.peso || null,
                proovedor: formData.proovedor || null
            };
            
            console.log("Enviando datos al API:", productoData);
            
            // Intentar crear el producto
            const productResponse = await axios.post("http://localhost:3036/productos", productoData);
            
            console.log("Respuesta del servidor:", productResponse.data);
            
            // Verificar si la respuesta contiene un ID válido
            const nuevoProductoId = 
                productResponse.data.id || 
                productResponse.data.insertId || 
                (productResponse.data.resultado && productResponse.data.resultado.insertId);
            
            console.log("ID del nuevo producto:", nuevoProductoId);
            
            // Si tenemos ID y hay imagen seleccionada, subirla
            if (selectedImage && nuevoProductoId) {
                console.log("Subiendo imagen para el producto ID:", nuevoProductoId);
                const imageFormData = new FormData();
                imageFormData.append('imagen', selectedImage);
                
                try {
                    const imageResponse = await axios.post(
                        `http://localhost:3036/productos/${nuevoProductoId}/imagen`, 
                        imageFormData, 
                        {
                            headers: { 'Content-Type': 'multipart/form-data' }
                        }
                    );
                    console.log("Imagen subida exitosamente:", imageResponse.data);
                } catch (imageError) {
                    console.error("Error al subir la imagen:", imageError);
                    // Continuamos aunque haya error en la imagen
                }
            }
            
            alert("Producto agregado exitosamente");
            
            // Limpiar formulario
            setFormData({
                producto: "",
                valorUnitario: "",
                peso: "",
                proovedor: ""
            });
            setSelectedImage(null);
            setPreviewImage(null);
            
            // Llamar al callback desde el componente App
            if (typeof onProductoAgregado === 'function') {
                onProductoAgregado();
            }
            
            // Navegar de vuelta a la lista de productos
            navigate('/productos');
        } catch (error) {
            console.error("Error al agregar el producto:", error);
            
            // Extraer y mostrar detalles del error para depuración
            let errorMsg = "Error al agregar el producto. ";
            
            if (error.response) {
                console.log("Respuesta de error:", error.response.data);
                errorMsg += `Status: ${error.response.status}. `;
                if (error.response.data && error.response.data.mensaje) {
                    errorMsg += error.response.data.mensaje;
                }
                setErrorDetails(error.response.data);
            } else if (error.request) {
                errorMsg += "No se recibió respuesta del servidor.";
            } else {
                errorMsg += error.message;
            }
            
            alert(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        navigate('/productos');
    };

    return (
        <div className="producto-form-container">
            <form onSubmit={handleSubmit}>
                <div className="form-group image-upload-section">
                    <label htmlFor="imagen">Imagen del Producto</label>
                    {/*añadir y manejar una imagen en vista previa*/}
                    <div className="image-upload-container">
                        {previewImage ? (
                            <div className="image-preview">
                                <img 
                                    src={previewImage} 
                                    alt="Vista previa" 
                                    className="preview-image"
                                />
                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setSelectedImage(null);
                                        setPreviewImage(null);
                                    }}
                                    className="remove-image-btn"
                                >
                                    ✖
                                </button>
                            </div>
                        ) : (
                            <div className="upload-placeholder">
                                <label htmlFor="imagen-input" className="upload-label">
                                    <span>Seleccionar Imagen</span>
                                    <input
                                        id="imagen-input"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="file-input"
                                    />
                                </label>
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="form-group">
                    <label htmlFor="producto">Nombre del Producto *</label>
                    <input
                        type="text"
                        id="producto"
                        name="producto"
                        value={formData.producto}
                        onChange={handleChange}
                        placeholder="Nombre del producto"
                        className="form-control"
                        required
                    />
                </div>
                
                <div className="form-group">
                    <label htmlFor="valorUnitario">Valor Unitario</label>
                    <input
                        type="number"
                        id="valorUnitario"
                        name="valorUnitario"
                        value={formData.valorUnitario}
                        onChange={handleChange}
                        placeholder="Valor unitario"
                        className="form-control"
                        min="0"
                    />
                </div>
                
                <div className="form-group">
                    <label htmlFor="peso">Peso (kg)</label>
                    <input
                        type="number"
                        id="peso"
                        name="peso"
                        value={formData.peso}
                        onChange={handleChange}
                        placeholder="Peso en kg"
                        className="form-control"
                        min="0"
                        step="0.01"
                    />
                </div>
                
                <div className="form-group">
                    <label htmlFor="proovedor">Proveedor</label>
                    <input
                        type="text"
                        id="proovedor"
                        name="proovedor"
                        value={formData.proovedor}
                        onChange={handleChange}
                        placeholder="Nombre del proveedor"
                        className="form-control"
                    />
                </div>
                
                {errorDetails && (
                    <div className="error-details">
                        <h3>Detalles del error:</h3>
                        <pre>{JSON.stringify(errorDetails, null, 2)}</pre>
                    </div>
                )}
                
                <div className="form-actions">
                    <button 
                        type="submit" 
                        className="save-btn"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
                    </button>
                    <button 
                        type="button" 
                        className="cancel-btn"
                        onClick={handleCancel}
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AgregarProducto;