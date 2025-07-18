import React, {useState} from "react";
import {actualizarCompania} from "../Services/api.js";

function EditCompany ({company, onSaveSuccess}) {

    const [name, setName] = useState(company.nombre);
    const [porcentaje, setPorcentaje] = useState(company.porcentaje);
    const [saveError, setSaveError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const handleChangeName = (e) => {
        const {name, value} = e.target
        if (name === 'nameCompania') {
            setName(value);
        }
    };

    const handleChangePorcentaje = (e) => {
        const {name, value} = e.target
        if (name === 'porcentajeCompania') {
            setPorcentaje(value);
        }
    };
    const handleSaveCompania = async (e) => {
        e.preventDefault();
        console.log("nombre de compañia : " + name)


        setSaveError(null);

    const updatedCompany = {
        id: company.id,
        nombre: name,
        porcentaje: porcentaje,
        estado: company.estado
    }
try {
    const saveData = await actualizarCompania(company.id,updatedCompany);
    setSuccessMessage(`Compañía guardada con éxito. id Compañia: ${saveData.id}`);
    if (onSaveSuccess) {
        onSaveSuccess();
    }

} catch (err) {
    // 5. Manejo de errores
    console.error("Error al actualizar la compañía:", err);
    // Muestra un mensaje de error al usuario, usando el mensaje del error lanzado por la API
    setSaveError(err.message || 'Error desconocido al guardar los cambios.');
};



}
    return(
        <div className="consolidacion-input-group">
            {saveError && <p className="consolidacion-error">Error: {saveError}</p>}
            {successMessage && <p className="consolidacion-success">Éxito: {successMessage}</p>}
            <form onSubmit={handleSaveCompania} className="consolidacion-form">
            <label htmlFor="fileFacturas" className="consolidacion-label">Nombre compañía:</label>
            <input
                type="text"
                id="nameCompania"
                name="nameCompania"
                onChange={handleChangeName}
                className="consolidacion-file-input"
                defaultValue={company.nombre}
            />
            <label htmlFor="fileFacturas" className="consolidacion-label">Nombre compañía:</label>
            <input
                type="text"
                id="porcentajeCompania"
                name="porcentajeCompania"
                onChange={handleChangePorcentaje}
                className="consolidacion-file-input"
                defaultValue={company.porcentaje}
            />
                <button type="submit" className="consolidacion-button">
                    Guardar
                </button>
            </form>


        </div>);
}
export default EditCompany