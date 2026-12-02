import React, { useState, useEffect } from "react";
import axios from "axios";

const EditarProducto = ({ producto, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    producto: "",
    valorUnitario: "",
    peso: "",
    proovedor: ""
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [isUpdatingImage, setIsUpdatingImage] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const noImagePlaceholder = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2UwZTBlMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTIiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjNmQ2ZDZkIj5ObyBpbWFnZW48L3RleHQ+PC9zdmc+";

  useEffect(() => {
    // Initialize form with product data
    if (producto) {
      setFormData({
        producto: producto.producto || "",
        valorUnitario: producto.valorUnitario || "",
        peso: producto.peso || "",
        proovedor: producto.proovedor || ""
      });
    }
  }, [producto]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "valorUnitario" || name === "peso" 
        ? value === "" ? null : parseFloat(value) 
        : value
    });
  };
  
  // Manejar la selección de imagen
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      // Crear vista previa de la imagen
      const fileReader = new FileReader();
      fileReader.onloadend = () => {
        setPreviewImage(fileReader.result);
        setIsUpdatingImage(true);
      };
      fileReader.readAsDataURL(file);
    }
  };
  
  // Subir la imagen seleccionada
  const handleUploadImage = async () => {
    if (!selectedImage) return;
    
    try {
      const formData = new FormData();
      formData.append('imagen', selectedImage);
      
      await axios.post(`http://localhost:3036/productos/${producto.id}/imagen`, 
        formData, 
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      
      setIsUpdatingImage(false);
      alert('Imagen actualizada con éxito');
    } catch (error) {
      console.error("Error al actualizar la imagen:", error);
      alert("Error al actualizar la imagen. Por favor, intente nuevamente.");
    }
  };
  
  // Cancelar la subida de imagen
  const handleCancelImageUpload = () => {
    setSelectedImage(null);
    setPreviewImage(null);
    setIsUpdatingImage(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("Enviando datos al API:", formData);
      
      // Primero actualizar los datos del producto
      await axios.put(`http://localhost:3036/productos/${producto.id}`, formData);
      
      // Si hay una imagen seleccionada, subirla
      if (selectedImage) {
        await handleUploadImage();
      }
      
      onSave();
    } catch (error) {
      console.error("Error al actualizar el producto:", error);
      alert("Error al actualizar el producto. Por favor, intente nuevamente.");
    }
  };

  return (
    <tr className="edit-row">
      <td className="edit-image-cell">
        <div className="edit-image-container">
          {isUpdatingImage ? (
            previewImage && (
              <div className="image-preview-small">
                <img 
                  src={previewImage}
                  alt="Vista previa" 
                  className="preview-image-small"
                />
                <div className="image-upload-controls">
                  <button 
                    type="button" 
                    className="confirm-image-btn"
                    onClick={handleUploadImage}
                  >
                    ✓
                  </button>
                  <button 
                    type="button" 
                    className="cancel-image-btn"
                    onClick={handleCancelImageUpload}
                  >
                    ✕
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="product-image-edit-wrapper">
              <img 
                src={imageLoadError 
                  ? noImagePlaceholder 
                  : `http://localhost:3036/productos/${producto.id}/imagen`}
                alt={producto.producto}
                onError={() => setImageLoadError(true)}
                className="product-image"
              />
              <div className="change-image-overlay">
                <label htmlFor="edit-image-input" className="change-image-btn">
                  <span>Cambiar</span>
                  <input
                    id="edit-image-input"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </td>
      <td>
        <input
          type="text"
          name="producto"
          value={formData.producto}
          onChange={handleChange}
          placeholder="Nombre del producto"
          className="edit-input"
        />
      </td>
      <td>
        <input
          type="number"
          name="valorUnitario"
          value={formData.valorUnitario}
          onChange={handleChange}
          placeholder="Valor unitario"
          className="edit-input"
        />
      </td>
      <td>
        <input
          type="number"
          name="peso"
          value={formData.peso}
          onChange={handleChange}
          placeholder="Peso en kg"
          className="edit-input"
          step="0.01"
        />
      </td>
      <td>
        <input
          type="text"
          name="proovedor"
          value={formData.proovedor}
          onChange={handleChange}
          placeholder="Proveedor"
          className="edit-input"
        />
      </td>
      <td colSpan="2" className="action-cell">
        <button type="button" onClick={handleSubmit} className="save-btn">
          Guardar
        </button>
        <button type="button" onClick={onCancel} className="cancel-btn">
          Cancelar
        </button>
      </td>
    </tr>
  );
};

export default EditarProducto;
