// src/components/TituloPrincipal.jsx
import React from 'react'; // No es estrictamente necesario en React 17+, pero buena práctica visual

// Definimos nuestro componente funcional
function TituloPrincipal({titulo, subtitulo}) {
    return (
        <header>
            <h1>{titulo}</h1>
            <p>{subtitulo}</p>
        </header>
    );
}

// Exportamos el componente para poder usarlo en otras partes de la aplicación
export default TituloPrincipal;