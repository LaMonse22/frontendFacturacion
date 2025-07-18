// src/components/GestionCompania.jsx

import React, { useState, useEffect } from "react";
import { buscarCompaniasPorNombre } from "../Services/api.js"; // Asegúrate de la ruta correcta
import EditCompany from "./EditCompany.jsx"; // Asegúrate de la ruta correcta

function GestionCompania() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [consolidatedData, setConsolidatedData] = useState([]); // Almacena la lista de compañías
    const [searchTerm, setSearchTerm] = useState(''); // Nuevo estado para el término de búsqueda del input

    // --- ESTADOS CLAVE PARA CONTROLAR LA VISTA ---
    // 'list': muestra la tabla de búsqueda y resultados
    // 'edit': muestra el formulario de edición
    const [currentView, setCurrentView] = useState('list');
    const [companyToEdit, setCompanyToEdit] = useState(null); // Almacena la compañía seleccionada para editar
    // --- FIN ESTADOS CLAVE ---

    // Controlar el input de búsqueda
    const handleChangeSearchTerm = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleBuscarCompania = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        setConsolidatedData([]); // Siempre inicializar con un array vacío para evitar null en el map

        if (!searchTerm.trim()) { // Usar searchTerm para la validación
            setError('Por favor, digita el nombre de una compañía.');
            setLoading(false);
            return;
        }
        try {
            const data = await buscarCompaniasPorNombre(searchTerm); // Usar searchTerm para la búsqueda
            if (data && data.length > 0) {
                setConsolidatedData(data);
                setSuccessMessage('Resultados encontrados.');
            } else {
                setConsolidatedData([]);
                setSuccessMessage('No se encontraron compañías con ese nombre.');
            }
            setCurrentView('list'); // Asegúrate de estar en la vista de lista después de la búsqueda
        } catch (err) {
            setError(err.message || 'Error desconocido al buscar compañías.');
            setConsolidatedData([]);
        } finally {
            setLoading(false);
        }
    };

    // Función que se llama al hacer clic en "Editar" en una fila
    const handleGoEditCompany = (companySelected) => {
        setCompanyToEdit(companySelected); // Guarda la compañía completa en el estado
        setCurrentView('edit');           // Cambia la vista a 'edit'
    };

    // Función para volver a la lista (usada por EditCompany al cancelar o guardar)
    const handleBackToList = () => {
        setCompanyToEdit(null); // Limpia la compañía seleccionada
        setCurrentView('list');  // Vuelve a la vista de lista
        handleBuscarCompania({ preventDefault: () => {} }); // Vuelve a ejecutar la búsqueda para refrescar la lista
                                                            // Pasa un objeto simulado de evento si es necesario
    };

    return (
        <div className="consolidacion-container">
            {/* Botón para volver a la lista, visible solo si estamos en la vista de edición */}
            {currentView === 'edit' && (
                <button onClick={handleBackToList} className="back-button">
                    ⬅️ Volver a la Lista
                </button>
            )}

            <h2 className="consolidacion-heading">Gestión de compañías</h2>


            {loading && <p className="consolidacion-loading">Cargando...</p>}
            {error && <p className="consolidacion-error">Error: {error}</p>}
            {successMessage && <p className="consolidacion-success">Éxito: {successMessage}</p>}


            {currentView === 'list' && (
                <>
                    <form onSubmit={handleBuscarCompania} className="consolidacion-form">
                        <div className="consolidacion-input-group">
                            <label htmlFor="nameCompania" className="consolidacion-label">Nombre compañía:</label>
                            <input
                                type="text"
                                id="nameCompania"
                                name="nameCompania"
                                value={searchTerm} // Controlado por el estado searchTerm
                                onChange={handleChangeSearchTerm} // Actualiza searchTerm
                                className="consolidacion-file-input"
                                autoComplete="off" // Sugerencia: para evitar autocompletado del navegador
                            />
                        </div>
                        <button type="submit" disabled={loading} className="consolidacion-button">
                            Buscar
                        </button>
                    </form>

                    {/* Sección de la tabla de resultados */}
                    <div className="component-section-preview">
                        <h3 className="section-subheading">Compañías Encontradas</h3>
                        {consolidatedData.length > 0 ? (
                            <div className="collapsible-content">
                                <div className="table-responsive">
                                    <table className="data-table">
                                        <thead>
                                        <tr><th>ID</th><th>Nombre</th><th>Porcentaje</th>
                                            <th>Estado</th><th>Acciones</th></tr>
                                        </thead>
                                        <tbody>
                                        {consolidatedData.map((company) => (
                                            <tr key={company.id}>
                                                <td data-label="ID">{company.id}</td>
                                                <td data-label="Nombre">{company.nombre}</td>
                                                <td data-label="Porcentaje">{company.porcentaje}</td>
                                                <td data-label="Estado">{company.estado}</td>
                                                <td data-label="Acciones">
                                                    <button
                                                        onClick={() => handleGoEditCompany(company)} // Pasa el objeto completo
                                                        className="btn btn-info btn-small"
                                                    >
                                                        Editar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            !loading && searchTerm.trim() && <p className="message-info">No hay compañías para mostrar.</p>
                        )}
                        {!searchTerm.trim() && !loading && <p className="message-info">Ingresa un nombre para buscar compañías.</p>}
                    </div>
                </>
            )}

            {/* 2. Vista de edición (Componente EditCompany) */}
            {currentView === 'edit' && companyToEdit && (
                <EditCompany
                    company={companyToEdit} // Pasa el objeto de la compañía seleccionado
                    onSaveSuccess={handleBackToList}

                />
            )}
        </div>
    );
}

export default GestionCompania;