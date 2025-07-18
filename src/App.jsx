// src/App.jsx
import React, { useState } from 'react';
// ^  También traemos nuestros utensilios y el 'useState' para recordar cosas.
//    Aquí, 'useState' es crucial porque el Organizador necesita recordar la lista de comidas que se han preparado.

import TituloPrincipal from './components/TituloPrincipal';
import ConsolidacionForm from "./components/ConsolidacionForm.jsx";
import GestionCompania from "./components/GestionCompania.jsx";

import './App.css';
import './styles/global.css'
import HomePage from "./components/HomePage.jsx";

// Este es el "Organizador de Fiestas" principal.
function App() {
    // Define el estado para controlar la vista activa en el componente App
    const [activeView, setActiveView] = useState('home'); // Estado inicial 'home' para mostrar HomePage

    const handleGestionarClick = () => {
        setActiveView('gestion'); // Cambia la vista a 'gestion'
    };

    const handleConsolidarClick = () => {
        setActiveView('consolidar'); // Cambia la vista a 'consolidar'
    };

    const handleBackToHome = () => {
        setActiveView('home'); // Función para volver a la HomePage
    };

    return (
        <div className="App">
            {/* Botón para volver a HomePage, visible solo si no estamos en 'home' */}
            {activeView !== 'home' && (
                <button onClick={handleBackToHome} className="back-button">
                    ⬅️ Volver al Inicio
                </button>
            )}

            {/* Renderizado condicional basado en el estado activeView */}
            {activeView === 'home' && (
                <HomePage
                    onGestionarClick={handleGestionarClick}
                    onConsolidarClick={handleConsolidarClick}
                />
            )}

            {activeView === 'gestion' && <GestionCompania />}
            {activeView === 'consolidar' && <ConsolidacionForm />}
            <footer style={{ textAlign: 'center', marginTop: '40px', padding: '20px', backgroundColor: '#f0f0f0', borderTop: '1px solid #ddd' }}>
                <p>&copy; 2025 Sistema de Gestión de Logística. Desarrollado por Mayer Monsalve con React y Spring Boot.</p>
            </footer>
        </div>

    );
}

export default App;