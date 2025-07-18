// src/components/FacturaDetalleModal.jsx

import React, {useState} from 'react';
import {exportToExcel} from "../utils/excelUtils.js";

function FacturaDetalleModal({ show, onClose, facturas, contractId }) {
    const [, setSuccessMessage] = useState(null);
    const [error, setError] = useState(null);

    if (!show) {
        return null;
    }

    // Función auxiliar para formatear fechas (si no la tienes en un utils global)
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        return date.toLocaleDateString('es-CO', options);
    };
    const downloadFacturasConsolidadas = () => {
        if (facturas) {
            // Mapea los datos para que los nombres de las columnas sean más amigables en el Excel si es necesario
            const dataToExport = facturas.map(factura => ({
                'Contract ID': factura.contractId,
                'Block ID': factura.idViaje,
                'Driver Name': factura.driverName,
                'Compañía': factura.nombreCompania,
                // Agrega más campos si los tienes y quieres exportarlos
            }));
            exportToExcel(dataToExport, 'Facturas Consolidadas', 'facturas_capacity.xlsx');
            setSuccessMessage('Archivo "facturas_consolidadas.xlsx" descargado.');
        } else {
            setError('No hay facturas consolidadas para descargar.');
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3 className="modal-title">Detalle de Facturas para Contract ID: {contractId}</h3>
                    <button className="modal-close-button" onClick={onClose}>&times;</button>
                    <button
                        onClick={(e) => { e.stopPropagation();
                            downloadFacturasConsolidadas(); }} // Previene que se colapse al hacer clic en descargar
                        className="btn btn-info btn-small"
                        style={{ marginLeft: '15px' }}
                    >
                        Descargar Excel
                    </button>
                </div>
                <div className="modal-body">
                    {facturas && facturas.length > 0 ? (
                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                <tr>
                                    <th>Contract id</th>
                                    <th>Block id</th>
                                    <th>Origen</th>
                                    <th>Fecha Origen</th>
                                    <th>Destino</th>
                                    <th>Fecha Destino</th>
                                    <th>Driver Name</th>
                                    <th>Compañía</th>
                                    <th>Valor</th>
                                    <th>Estado</th>
                                </tr>
                                </thead>
                                <tbody>
                                {facturas.map((factura, index) => (
                                    <tr key={index}>
                                        <td data-label="ID Factura">{factura.contractId}</td>
                                        <td data-label="Block id">{factura.idViaje}</td>
                                        <td data-label="Origen">{factura.origen}</td>
                                        <td data-label="Fecha Origen">{formatDate(factura.fechaOrigen)}</td>
                                        <td data-label="Destino">{factura.destino}</td>
                                        <td data-label="Fecha Destino">{formatDate(factura.fechaDestino)}</td>
                                        <td data-label="Driver Name">{factura.driverName}</td>
                                        <td data-label="Compañía">{factura.nombreCompania}</td>
                                        <td data-label="Valor">{factura.pay?.toFixed(2)}</td>
                                        <td data-label="Estado">{factura.estado}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="message-info">No se encontraron facturas para este Contract ID.</p>
                    )}
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Cerrar</button>
                </div>
            </div>
        </div>
    );
}

export default FacturaDetalleModal;