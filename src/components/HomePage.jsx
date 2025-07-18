import React from "react";

function HomePage({ onGestionarClick, onConsolidarClick }) {
    return (
        <div className="home-page-container">
            <h1>Bienvenido a la Aplicación de Gestión de Facturas</h1>
            <p>Selecciona una opción para continuar:</p>

            <div className="consolidacion-actions">
                <button onClick={onGestionarClick} className="action-button">
                    Gestionar Compañías
                </button>
                <button onClick={onConsolidarClick} className="action-button">
                    Consolidar Facturas
                </button>
            </div>
        </div>
    );
}
export default HomePage