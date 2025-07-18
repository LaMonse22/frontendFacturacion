// src/ExcelUploader/ExcelUploadForm.jsx
import React, { useState } from 'react';
// ^  Igual que antes, traemos nuestros utensilios de cocina: 'React' y 'useState' para recordar cosas.

// Aquí está la primera gran diferencia:
// `function ExcelUploadForm({ onUploadSuccess }) {`
//   - Ahora, los paréntesis reciben un objeto `{ onUploadSuccess }`. Esto significa que nuestro Cocinero
//     **espera** que el Organizador le entregue algo llamado `onUploadSuccess` cuando lo invite a la fiesta.
//     ¡Este `onUploadSuccess` no es un ingrediente, es el **walkie-talkie**!
//   - `onUploadSuccess` es el nombre de una **propiedad (prop)**. En React, las props son la forma principal
//     en que los componentes padre le pasan información a los componentes hijo.
//   - En este caso, lo que el padre le pasará será una **función**.
function ExcelUploadForm({ onUploadSuccess }) {

    // Los recordatorios internos del cocinero (estados) son exactamente iguales:
    // para el nombre de la comida terminada (`fileName`) y si está cocinando (`isUploading`).
    const [fileName, setFileName] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // La "acción de preparar comida" sigue siendo la misma al principio:
    const handleFileUpload = () => {
        setIsUploading(true); // "Pongo mi letrero de 'cocinando'."
        console.log('Simulando carga de archivo...');

        // Sigo esperando 2 segundos para simular el tiempo de cocción.
        setTimeout(() => {
            const fakeFileName = `reporte_viajes_${new Date().getTime()}.xlsx`; // Creo un nombre para la comida.
            setFileName(fakeFileName); // Guardo el nombre de la comida.
            setIsUploading(false); // Quito el letrero de 'cocinando'.
            console.log(`Archivo simulado subido: ${fakeFileName}`);

            // ¡¡¡NUEVA PARTE CRÍTICA AQUÍ!!!
            // `if (onUploadSuccess)`: "Primero, reviso mi walkie-talkie. ¿Me dio el Organizador uno?
            //                       Si la prop `onUploadSuccess` existe (no es `undefined`), significa que sí."
            if (onUploadSuccess) {
                // `onUploadSuccess(fakeFileName);`: "¡Sí! Entonces, uso el walkie-talkie
                //                               para avisarle al Organizador: '¡Comida lista! Se llama [nombre]'.
                //                               Le paso el `fakeFileName` para que sepa qué comida terminé."
                // Al llamar a esta función, estamos "disparando un evento" o "enviando una notificación"
                // desde el hijo hacia el padre.
                onUploadSuccess(fakeFileName);
            }
        }, 2000);
    };

    // La parte visual (JSX) del cocinero no cambió. Sigue mostrando un botón,
    // y mensajes de 'cocinando' o 'comida lista' basándose en sus propios recordatorios.
    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', marginBottom: '20px' }}>
            <h2>Cargar Archivo Excel</h2>
            {isUploading ? (
                <p>Subiendo archivo, por favor espera...</p>
            ) : (
                <button onClick={handleFileUpload}>
                    Simular Carga de Archivo de Viajes
                </button>
            )}
            {fileName && (
                <p style={{ color: 'green', fontWeight: 'bold' }}>
                    Archivo "{fileName}" subido con éxito (simulado).
                </p>
            )}
            <p>
                En un futuro, aquí seleccionarás el archivo real y lo enviaremos a Spring Boot.
            </p>
        </div>
    );
}

export default ExcelUploadForm; // "El Cocinero con Walkie-Talkie está listo para ser invitado."