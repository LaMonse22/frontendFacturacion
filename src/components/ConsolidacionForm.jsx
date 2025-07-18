// frontend/src/components/ConsolidacionForm.jsx

// Línea 1: Importa React y los hooks useState y useEffect.
// TEORÍA:
// - React: La biblioteca principal para construir interfaces de usuario.
// - useState: Un hook de React que te permite añadir estado a tus componentes funcionales.
//   Cuando el estado cambia, el componente se vuelve a renderizar.
// - useEffect: Un hook de React que te permite realizar "efectos secundarios" en componentes funcionales,
//   como peticiones de datos, suscripciones, o manipulación directa del DOM.
import React, { useState, useEffect } from 'react';
import FacturaDetalleModal from "./FacturaDetalleModal.jsx";

// Línea 7: Importa las funciones de la API que este componente va a utilizar.
// TEORÍA: Aquí es donde conectamos directamente con nuestro archivo api.js centralizado.
// Esto mantiene la lógica de la API separada de la lógica de la UI.
import { consolidarFacturacion, guardarFacturacion, getFacturasByContractId } from '../services/api';
import {exportToExcel, exportToExcelModified2} from "../utils/excelUtils.js";

// Línea 11: Define el componente funcional ConsolidacionForm.
// TEORÍA: Los componentes funcionales son la forma moderna de escribir componentes en React.
// Reciben 'props' (propiedades) como argumento y devuelven JSX (JavaScript XML) que describe la UI.
function ConsolidacionForm() {
    // --- ESTADOS DEL COMPONENTE ---
    // Línea 15-20: Define los estados utilizando el hook useState.
    // TEORÍA: useState devuelve un array con dos elementos:
    //   1. El valor actual del estado.
    //   2. Una función para actualizar ese estado.
    // Ej: const [nombreEstado, setNombreEstado] = useState(valorInicial);

    const [facturasFile, setFacturasFile] = useState(null); // Almacena el archivo de facturas seleccionado.
    const [viajesFile, setViajesFile] = useState(null);     // Almacena el archivo de viajes seleccionado.
    const [dateFrom, setDateFrom] = useState('');           // Almacena la fecha de inicio del rango.
    const [dateTo, setDateTo] = useState('');               // Almacena la fecha de fin del rango.
    const [consolidatedData, setConsolidatedData] = useState(null); // Almacena la respuesta de la API de consolidación (la previsualización).
    const [loading, setLoading] = useState(false);          // Indica si una operación de la API está en curso (true = mostrando spinner).
    const [error, setError] = useState(null);               // Almacena cualquier mensaje de error.
    const [successMessage, setSuccessMessage] = useState(null); // Almacena mensajes de éxito.

    const [showFacturasModal, setShowFacturasModal] = useState(false);
    const [modalFacturas, setModalFacturas] = useState([]);
    const [currentContractId, setCurrentContractId] = useState('');
    const [showFacturasConsolidadas, setShowFacturasConsolidadas] = useState(true); // Empieza desplegada
    const [showCapacitiesGenerados, setShowCapacitiesGenerados] = useState(true);   // Empieza desplegada
    const [showFacturasSinViaje, setShowFacturasSinViaje] = useState(true);
    const [showDescarga, setShowDescarga] = useState(false);

    // Función auxiliar para formatear fechas (la misma que en LotesHistorial, podemos reusarla)
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'numeric', day: 'numeric' }; // Formato más simple para la tabla
        return date.toLocaleDateString('es-CO', options);
    };
    // Línea 24: Hook useEffect para limpiar mensajes de éxito/error después de un tiempo.
    // TEORÍA: Este useEffect se ejecuta cada vez que 'successMessage' o 'error' cambian.
    // Si hay un mensaje, establece un temporizador para limpiarlo después de 5 segundos.
    // La función de retorno ('return clearTimeout(timer)') es una función de limpieza que se ejecuta
    // cuando el componente se desmonta o antes de que el efecto se vuelva a ejecutar.
    useEffect(() => {
        if (successMessage || error) {
            const timer = setTimeout(() => {
                setSuccessMessage(null);
                setError(null);
            }, 5000); // Limpiar después de 5 segundos
            return () => clearTimeout(timer); // Limpiar el temporizador si el componente se desmonta o el estado cambia de nuevo
        }
    }, [successMessage, error]); // Dependencias: el efecto se re-ejecuta si estos estados cambian.

    // --- MANEJADORES DE EVENTOS ---

    // Línea 39: Manejador para el cambio en los inputs de tipo 'file'.
    const handleFileChange = (e) => {
        const { name, files } = e.target; // Desestructura 'name' (nombre del input) y 'files' (archivos seleccionados).
        if (name === 'fileFacturas') {
            setFacturasFile(files[0]); // Guarda el primer archivo seleccionado para facturas.
        } else if (name === 'fileViajes') {
            setViajesFile(files[0]);   // Guarda el primer archivo seleccionado para viajes.
        }
    };

    // Línea 48: Manejador para el cambio en los inputs de tipo 'date'.
    const handleDateChange = (e) => {
        const { name, value } = e.target; // Desestructura 'name' y 'value' (la fecha en formato string).
        if (name === 'dateFrom') {
            setDateFrom(value);
        } else if (name === 'dateTo') {
            setDateTo(value);
        }
    };

    // Línea 57: Manejador para el envío del formulario de consolidación.
    // Es una función 'async' porque va a usar 'await' para llamar a la API.
    const handleConsolidar = async (e) => {
        e.preventDefault(); // Previene el comportamiento por defecto del formulario (recargar la página).

        // Línea 61-64: Reinicia los estados de carga, error y éxito, y limpia los datos consolidados previos.
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        setConsolidatedData(null); // Limpia la previsualización anterior.
        setShowDescarga(true);

        // Línea 66-70: Validación básica de inputs.
        if (!facturasFile || !viajesFile || !dateFrom || !dateTo) {
            setError('Por favor, selecciona los archivos y fechas.');
            setLoading(false);
            return; // Sale de la función si la validación falla.
        }

        try {
            // Línea 74: ¡LA LLAMADA A LA API!
            // await consolidarFacturacion(...): Llama a la función de api.js y espera a que la Promesa se resuelva.
            // Si se resuelve con éxito, 'data' contendrá la respuesta JSON del backend.
            const data = await consolidarFacturacion(
                facturasFile,
                viajesFile,
                new Date(dateFrom), // Convierte la cadena de fecha a un objeto Date.
                new Date(dateTo)
            );
            setConsolidatedData(data); // Almacena los datos consolidados para mostrarlos o guardarlos.
            setSuccessMessage('Datos consolidados con éxito para previsualización.');
        } catch (err) {
            // Línea 84: Si la Promesa de consolidarFacturacion es rechazada, se captura el error aquí.
            // err.message: Accede al mensaje de error que lanzamos en api.js.
            setError(err.message || 'Error desconocido al consolidar.');
        } finally {
            // Línea 87: Este bloque se ejecuta siempre, haya éxito o error.
            // Es ideal para limpiar estados de carga.
            setLoading(false);
        }
    };

    // Línea 92: Manejador para el botón de guardar.
    // Es una función 'async' porque va a usar 'await' para llamar a la API.
    const handleGuardar = async () => {
        // Línea 95-97: Reinicia estados.
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        // Línea 99-103: Validación: debe haber datos consolidados para guardar.
        if (!consolidatedData) {
            setError('No hay datos consolidados para guardar.');
            setLoading(false);
            return;
        }

        try {
            // Línea 107: ¡LA LLAMADA A LA API PARA GUARDAR!
            // await guardarFacturacion(...): Llama a la función de api.js y espera a que la Promesa se resuelva.
            // 'consolidatedData' es el objeto que obtuvimos de la previsualización y que ahora enviamos para guardar.
            const savedData = await guardarFacturacion(consolidatedData);
            setSuccessMessage(`Facturación guardada con éxito. Lote ID: ${savedData.idLoteFacturacion}`);
            setShowDescarga(true);
            // Línea 112-116: Limpia el formulario después de un guardado exitoso.
            /*setConsolidatedData(null);
            setFacturasFile(null);
            setViajesFile(null);
            setDateFrom('');
            setDateTo('');*/
        } catch (err) {
            // Línea 119: Captura el error si la Promesa de guardarFacturacion es rechazada.
            setError(err.message || 'Error desconocido al guardar.');
        } finally {
            // Línea 122: Siempre desactiva la carga.
            setLoading(false);
        }
    };
    // --- NUEVA FUNCIÓN PARA ABRIR LA MODAL Y CARGAR FACTURAS ---
    const handleShowFacturasByContract = async (contractId) => {
        setLoading(true);
        setError(null);
        setModalFacturas([]); // Limpiar facturas previas
        setCurrentContractId(contractId); // Guardar el ID del contrato actual

        try {
            const facturas = await getFacturasByContractId(contractId);
            setModalFacturas(facturas);
            setShowFacturasModal(true); // Mostrar la modal
        } catch (err) {
            console.error(`Error al cargar facturas para Contract ID ${contractId}:`, err);
            setError(`No se pudieron cargar las facturas para el Contract ID ${contractId}: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };
    const handleCloseFacturasModal = () => {
        setShowFacturasModal(false);
        setModalFacturas([]);
        setCurrentContractId('');
    };

    const downloadFacturasConsolidadas = () => {
        if (consolidatedData && consolidatedData.facturasConsolidadas) {
            // Mapea los datos para que los nombres de las columnas sean más amigables en el Excel si es necesario
            const dataToExport = consolidatedData.facturasConsolidadas.map(factura => ({
                'Block ID': factura.idViaje,
                'Origen': factura.origen,
                'Fecha Origen': formatDate(factura.fechaOrigen),
                'Destino': factura.destino,
                'Fecha Destino': formatDate(factura.fechaDestino),
                'Driver Name': factura.driverName,
                'Compañía': factura.nombreCompania,
                'Valor pagado amazon': parseFloat(factura.pay),
                'Porcentaje':parseFloat((parseFloat(factura.pay) * parseFloat(factura.porcentaje) / 100).toFixed(2)),
                'Seguro':0,
                'Total a pagar': parseFloat((parseFloat(factura.pay) - (parseFloat(factura.pay) * parseFloat(factura.porcentaje) / 100)).toFixed(2)),
                'Estado': factura.estado,
                'Raw Porcentaje Value (Hidden)': factura.porcentaje
                // Agrega más campos si los tienes y quieres exportarlos
            }));
            exportToExcelModified2(dataToExport, 'Trips',
                'facturas_consolidadas_por_compania.xlsx');

            //exportToExcel(dataToExport, 'Facturas Consolidadas', 'facturas_consolidadas.xlsx');
            setSuccessMessage('Archivo "facturas_consolidadas.xlsx" descargado.');
        } else {
            setError('No hay facturas consolidadas para descargar.');
        }
    };

    const downloadCapacitiesGenerados = () => {
        if (consolidatedData && consolidatedData.capacities) {
            const dataToExport = consolidatedData.capacities.map(capacity => ({
                'Contract ID': capacity.contractId,
                'Valor a Pagar': capacity.valorAPagar,
                // Otros campos de capacity si los necesitas en el Excel
            }));
            exportToExcel(dataToExport, 'Capacities Generados', 'capacities_generados.xlsx');
            setSuccessMessage('Archivo "capacities_generados.xlsx" descargado.');
        } else {
            setError('No hay capacities generados para descargar.');
        }
    };

    const downloadFacturasSinViaje = () => {
        if (consolidatedData && consolidatedData.facturasSinViajeAsociado) {
            const dataToExport = consolidatedData.facturasSinViajeAsociado.map(factura => ({
                'Block ID': factura.idViaje,
                'Contract ID': factura.contractId,
                'Valor a Pagar': factura.valorAPagar,
                // Otros campos de facturas sin viaje si los necesitas
            }));
            exportToExcel(dataToExport, 'Facturas Sin Viaje', 'facturas_sin_viaje.xlsx');
            setSuccessMessage('Archivo "facturas_sin_viaje.xlsx" descargado.');
        } else {
            setError('No hay facturas sin viaje asociado para descargar.');
        }
    };
    // -------------------------------------------------------------


    // --- RENDERIZADO DEL COMPONENTE (JSX) ---
    // Línea 126: Retorna el JSX que define la interfaz de usuario del formulario.
    return (
        <div className= "consolidacion-container">
            <h2 className="consolidacion-heading">Consolidación de Facturación</h2>

            {/* Mensajes de estado */}
            {loading && <p className="consolidacion-loading">Cargando...</p>}
            {error && <p className="consolidacion-error">Error: {error}</p>}
            {successMessage && <p className="consolidacion-success">Éxito: {successMessage}</p>}

            {/* Formulario de carga y fechas */}
            <form onSubmit={handleConsolidar} className="consolidacion-form">
                <div className="consolidacion-input-group">
                    <label htmlFor="fileFacturas" className="consolidacion-label">Archivo de Facturas (Excel):</label>
                    <input
                        type="file"
                        id="fileFacturas"
                        name="fileFacturas"
                        accept=".xlsx, .xls" // Acepta solo archivos Excel.
                        onChange={handleFileChange}
                        className="consolidacion-file-input"
                    />
                </div>
                <div className="consolidacion-input-group">
                    <label htmlFor="fileViajes" className="consolidacion-label">Archivo de Viajes (Excel):</label>
                    <input
                        type="file"
                        id="fileViajes"
                        name="fileViajes"
                        accept=".xlsx, .xls"
                        onChange={handleFileChange}
                        className="consolidacion-file-input"
                    />
                </div>
                <div className="consolidacion-input-group">
                    <label htmlFor="dateFrom" className="consolidacion-label">Fecha Desde:</label>
                    <input
                        type="date"
                        id="dateFrom"
                        name="dateFrom"
                        value={dateFrom}
                        onChange={handleDateChange}
                        className="consolidacion-date-input"
                    />
                </div>
                <div className="consolidacion-input-group">
                    <label htmlFor="dateTo" className="consolidacion-label">Fecha Hasta:</label>
                    <input
                        type="date"
                        id="dateTo"
                        name="dateTo"
                        value={dateTo}
                        onChange={handleDateChange}
                        className="consolidacion-date-input"
                    />
                </div>
                <button type="submit" disabled={loading} className="consolidacion-button">
                    Consolidar y Previsualizar
                </button>
            </form>

            {/* --- SECCIÓN DE PREVISUALIZACIÓN CON TABLAS --- */}
            {consolidatedData && (
                <div className="component-section-preview">
                    <h3 className="section-subheading">Previsualización de Consolidación</h3>
                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                        <button onClick={handleGuardar} disabled={loading} className="btn btn-primary">
                            Guardar Facturación
                        </button>
                    </div>

                    {/* --- SECCIÓN DE FACTURAS CONSOLIDADAS --- */}
                    {consolidatedData.facturasConsolidadas && consolidatedData.facturasConsolidadas.length > 0 && (
                        <div className="collapsible-section"> {/* Nuevo contenedor para la sección */}
                            <h4
                                className="section-subheading collapsible-header"
                                onClick={() => setShowFacturasConsolidadas(!showFacturasConsolidadas)}
                                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }} // Estilos para que parezca clicable
                            >
                                Facturas Consolidadas
                                <span style={{ marginLeft: '10px', fontSize: '0.8em' }}>
                                    ({showFacturasConsolidadas ? '▲ Contraer' : '▼ Desplegar'})
                                </span>
                                {showDescarga && (<button
                                    onClick={(e) => { e.stopPropagation();
                                        downloadFacturasConsolidadas(); }} // Previene que se colapse al hacer clic en descargar
                                    className="btn btn-info btn-small"
                                    style={{ marginLeft: '15px' }}
                                >
                                    Descargar Excel
                                </button>)}
                            </h4>
                            {showFacturasConsolidadas && ( // Renderiza la tabla solo si showFacturasConsolidadas es true
                                <div className="collapsible-content">
                                    <div className="table-responsive">
                                        <table className="data-table">
                                            <thead>
                                            <tr>
                                                <th>ID Factura</th>
                                                <th>Blockid</th>
                                                <th>Origen</th>
                                                <th>Fecha origen</th>
                                                <th>Destino</th>
                                                <th>Fecha destino</th>
                                                <th>Driver name</th>
                                                <th>Compañia</th>
                                                <th>Valor</th>
                                                <th>Porcentaje</th>
                                                <th>Estado</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {consolidatedData.facturasConsolidadas.map((factura, index) => (
                                                <tr key={index}>
                                                    <td data-label="ID Factura">{factura.id}</td>
                                                    <td data-label="Block id">{factura.idViaje}</td>
                                                    <td data-label="Origen">{factura.origen}</td>
                                                    <td data-label="Fecha origen">{formatDate(factura.fechaOrigen)}</td>
                                                    <td data-label="Destino">{factura.destino}</td>
                                                    <td data-label="Fecha destino">{formatDate(factura.fechaDestino)}</td>
                                                    <td data-label="Driver name">{factura.driverName}</td>
                                                    <td data-label="Compañia">{factura.nombreCompania}</td>
                                                    <td data-label="Valor">{factura.pay?.toFixed(2)}</td>
                                                    <td data-label="Valor">{(+factura.pay * +factura.porcentaje)?.toFixed(2)}</td>
                                                    <td data-label="Estado">{factura.estado}</td>
                                                </tr>
                                            ))}
                                            </tbody>
                                            <tfoot>
                                            <tr>
                                                <td colSpan="8" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total:</td>
                                                <td style={{ fontWeight: 'bold' }}>
                                                    {consolidatedData.totalFacturas.toFixed(2)}
                                                </td>
                                                <td></td>
                                            </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>
                            )}
                            {!showFacturasConsolidadas && ( // Mensaje cuando está contraído
                                <p className="message-info" style={{ marginTop: '10px', marginBottom: '20px' }}>
                                    Contenido de Facturas Consolidadas oculto.
                                </p>
                            )}
                        </div>
                    )}
                    {consolidatedData.facturasConsolidadas.length === 0 && ( // Si no hay datos
                        <p className="message-info">No hay facturas consolidadas para mostrar.</p>
                    )}

                    {/* --- SECCIÓN DE CAPACITIES GENERADOS --- */}
                    {consolidatedData.capacities && consolidatedData.capacities.length > 0 && (
                        <div className="collapsible-section">
                            <h4
                                className="section-subheading collapsible-header"
                                onClick={() => setShowCapacitiesGenerados(!showCapacitiesGenerados)}
                                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', marginTop: '30px' }}
                            >
                                Capacities Generados
                                <span style={{ marginLeft: '10px', fontSize: '0.8em' }}>
                                    ({showCapacitiesGenerados ? '▲ Contraer' : '▼ Desplegar'})
                                </span>
                                {showDescarga && (<button
                                    onClick={(e) => { e.stopPropagation(); downloadCapacitiesGenerados(); }}
                                    className="btn btn-info btn-small"
                                    style={{ marginLeft: '15px' }}
                                >
                                    Descargar Excel
                                </button>)
                            }
                            </h4>
                            {showCapacitiesGenerados && (
                                <div className="collapsible-content">
                                    <div className="table-responsive">
                                        <table className="data-table">
                                            <thead>
                                            <tr>
                                                <th>Contract id</th>
                                                <th>Valor</th>
                                                <th>Detalle</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {consolidatedData.capacities.map((capacity, index) => (
                                                <tr key={index}>
                                                    <td data-label="Contract id">{capacity.contractId}</td>
                                                    <td data-label="Valor">{capacity.valorAPagar?.toFixed(2)}</td>
                                                    <td data-label="Acciones">
                                                        <button
                                                            onClick={() => handleShowFacturasByContract(capacity.contractId)}
                                                            className="btn btn-info btn-small"
                                                        >
                                                            Ver Facturas
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                            <tfoot>
                                            <tr>
                                                <td colSpan="1" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total:</td>
                                                <td style={{ fontWeight: 'bold' }}>
                                                    {consolidatedData.capacities
                                                        .reduce((sum, capacity) => sum + capacity.valorAPagar, 0)
                                                        .toFixed(2)}
                                                </td>
                                                <td></td>
                                            </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>
                            )}
                            {!showCapacitiesGenerados && (
                                <p className="message-info" style={{ marginTop: '10px', marginBottom: '20px' }}>
                                    Contenido de Capacities Generados oculto.
                                </p>
                            )}
                        </div>
                    )}
                    {consolidatedData.capacities.length === 0 && (
                        <p className="message-info">No hay capacities generados para mostrar.</p>
                    )}

                    {/* Renderiza el componente Modal (sin cambios aquí) */}
                    <FacturaDetalleModal
                        show={showFacturasModal}
                        onClose={handleCloseFacturasModal}
                        facturas={modalFacturas}
                        contractId={currentContractId}
                    />

                    {/* --- SECCIÓN DE FACTURAS SIN VIAJES --- */}
                    {consolidatedData.facturasSinViajeAsociado && consolidatedData.facturasSinViajeAsociado.length > 0 && (
                        <div className="collapsible-section">
                            <h4
                                className="section-subheading collapsible-header"
                                onClick={() => setShowFacturasSinViaje(!showFacturasSinViaje)}
                                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', marginTop: '30px' }}
                            >
                                Facturas Sin Viajes
                                <span style={{ marginLeft: '10px', fontSize: '0.8em' }}>
                                    ({showFacturasSinViaje ? '▲ Contraer' : '▼ Desplegar'})
                                </span>
                                {showDescarga && (<button
                                    onClick={(e) => { e.stopPropagation(); downloadFacturasSinViaje(); }}
                                    className="btn btn-info btn-small"
                                    style={{ marginLeft: '15px' }}
                                >
                                    Descargar Excel
                                </button>)
                                }
                            </h4>
                            {showFacturasSinViaje && (
                                <div className="collapsible-content">
                                    <div className="table-responsive">
                                        <table className="data-table">
                                            <thead>
                                            <tr>
                                                <th>Blockid</th>
                                                <th>Contract id</th>
                                                <th>Valor</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {consolidatedData.facturasSinViajeAsociado.map((factura, index) => (
                                                <tr key={index}>
                                                    <td data-label="Block id">{factura.idViaje}</td>
                                                    <td data-label="Contract id">{factura.contractId}</td>
                                                    <td data-label="Valor">{factura.valorAPagar?.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                            {!showFacturasSinViaje && (
                                <p className="message-info" style={{ marginTop: '10px', marginBottom: '20px' }}>
                                    Contenido de Facturas Sin Viajes oculto.
                                </p>
                            )}
                        </div>
                    )}
                    {consolidatedData.facturasSinViajeAsociado.length === 0 && (
                        <p className="message-info">No hay facturas sin viaje asociado para mostrar.</p>
                    )}
                </div>
            )}
        </div>
    );
}

// Línea 204: Estilos CSS en línea para el componente.
// TEORÍA: En React, puedes definir estilos como objetos JavaScript y aplicarlos directamente a los elementos JSX.
// Es una forma sencilla para estilos pequeños o específicos de un componente.


// Línea 267: Exporta el componente para que pueda ser utilizado en otros archivos (como App.js).
export default ConsolidacionForm;