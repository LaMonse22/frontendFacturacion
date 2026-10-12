// frontend/src/services/api.js

// Línea 1: Define la URL base de tu API de Spring Boot.
// const es una palabra clave de JavaScript para declarar una constante. Significa que el valor de API_BASE_URL no puede ser reasignado.
// API_BASE_URL es el nombre de la constante.
// 'http://localhost:8080/api/facturacion' es el valor de la constante. Este es el punto de entrada principal para tus endpoints de facturación en el backend.
// TEORÍA: Usar constantes para URLs base es una buena práctica. Si despliegas tu backend en un servidor diferente, solo tendrías que cambiar esta línea.
const API_BASE_URL = 'http://localhost:8081/api';

// --- FUNCIONES PARA CONSOLIDACIÓN Y GUARDADO ---

// Línea 8: Inicia la definición de una función asíncrona exportable.
/**
 * Comentario JSDoc: Proporciona documentación estructurada para la función.
 * @param {File} facturasFile - Indica que 'facturasFile' es un parámetro de tipo File (objeto de archivo de JavaScript).
 * @param {File} viajesFile - 'viajesFile' también es un File.
 * @param {Date} dateFrom - 'dateFrom' es un objeto Date de JavaScript.
 * @param {Date} dateTo - 'dateTo' también es un objeto Date.
 * @returns {Promise<Object>} - La función devuelve una Promesa que se resolverá con un objeto (la respuesta JSON del backend).
 */
// export: Hace que esta función esté disponible para ser importada y usada en otros archivos JavaScript.
// const: Declara la función como una constante.
// consolidarFacturacion: Es el nombre de la función.
// async (facturasFile, viajesFile, dateFrom, dateTo): Define una función asíncrona que toma cuatro parámetros.
// TEORÍA: Las funciones 'async' en JavaScript permiten usar la palabra clave 'await' dentro de ellas.
// Esto hace que el código asíncrono (como las peticiones de red) parezca síncrono y sea más fácil de leer y manejar.
export const consolidarFacturacion = async (facturasFile, viajesFile, dateFrom, dateTo) => {
    const formData = new FormData();
    formData.append('fileFacturas', facturasFile);
    formData.append('fileViajes', viajesFile);
    formData.append('dateFrom', dateFrom.toISOString().split('T')[0]);
    formData.append('dateTo', dateTo.toISOString().split('T')[0]);

    try {
        const response = await fetch(`${API_BASE_URL}/facturacion/previsualizar-consolidado`, {
            method: 'POST',
            body: formData,
        });

        // --- SOLUCIÓN REFINADA: Intenta leer el cuerpo una sola vez y de forma segura ---
        // Primero, asume que la respuesta puede ser JSON, pero ten un fallback.
        // Captura el cuerpo de la respuesta como texto si hay un problema con JSON,
        // o si el response.ok es falso y no esperamos JSON del error.

        let responseText;
        try {
            // Clona la respuesta ANTES de intentar leerla.
            // Esto es un truco para permitir múltiples lecturas si es necesario,
            // pero es crucial no abusar de ello. Aquí lo usaremos para un manejo seguro.
            const clonedResponse = response.clone();
            responseText = await clonedResponse.text();
        } catch (e) {
            console.warn("Advertencia: No se pudo leer el cuerpo de la respuesta como texto.", e);
            responseText = "Cuerpo no disponible o ya consumido.";
        }

        // Si la respuesta no fue exitosa (código de estado 4xx o 5xx)
        if (!response.ok) {
            let errorMessage = `Error ${response.status} del servidor.`;
            try {
                // Intenta parsear el texto a JSON si parece ser JSON
                const errorData = JSON.parse(responseText);
                if (errorData.message) {
                    errorMessage += ` Mensaje: ${errorData.message}`;
                } else if (errorData.error) {
                    errorMessage += ` Error: ${errorData.error}`;
                } else {
                    errorMessage += ` Detalles: ${responseText.substring(0, 200)}...`;
                }
            } catch (parseError) {
                // Si el cuerpo no es JSON, usa el texto crudo
                errorMessage += ` Respuesta: ${responseText.substring(0, 200)}...`;
            }
            throw new Error(errorMessage);
        }

        // Si la respuesta fue exitosa (response.ok es true),
        // entonces sí esperamos JSON. Intentamos parsear.
        try {
            const data = JSON.parse(responseText);
            return data;
        } catch (parseError) {
            console.error("Error al parsear la respuesta JSON exitosa:", parseError, "Respuesta recibida:", responseText);
            throw new Error("Respuesta exitosa recibida, pero no se pudo parsear como JSON válido. Verifica el formato del backend.");
        }

    } catch (error) {
        // Captura errores de red (ej. servidor no disponible, CORS) o los errores lanzados arriba.
        console.error('Error en consolidarFacturacion:', error); // Loguea el error completo
        if (error.message.includes("Failed to fetch")) {
            throw new Error(`No se pudo conectar con el servidor. Por favor, asegúrate de que el backend esté en ejecución en ${API_BASE_URL}.`);
        } else if (error.message.includes("CORS")) {
            throw new Error(`Problema de CORS. Asegúrate de que tu backend permita peticiones desde ${window.location.origin}.`);
        } else {
            // Otros errores, incluyendo los que lanzamos arriba.
            throw new Error(`Error al consolidar la facturación: ${error.message}`);
        }
    }
};

/**
 * guardarFacturacion: Envía los datos consolidados (previamente obtenidos de /consolidar) al backend para guardarlos.
 * @param {Object} consolidadoResponse - El objeto FacturacionConsolidadaResponse obtenido del backend.
 * @returns {Promise<Object>} La respuesta del backend después de guardar.
 */
export const guardarFacturacion = async (consolidadoResponse) => {
    try {
        // Línea 65: Realiza una petición POST al endpoint '/guardar'.
        // Aquí no usamos FormData porque estamos enviando un objeto JSON puro, no archivos.
        const response = await fetch(`${API_BASE_URL}/facturacion/guardar-consolidado`, {
            method: 'POST',
            headers: {
                // Línea 69: Especifica que el cuerpo de la solicitud es JSON.
                // 'Content-Type': Esta cabecera HTTP informa al servidor sobre el formato del cuerpo de la petición.
                'Content-Type': 'application/json',
            },
            // Línea 72: Convierte el objeto JavaScript `consolidadoResponse` a una cadena de texto JSON.
            // TEORÍA: Cuando envías datos en un `body` con `Content-Type: application/json`, el cuerpo debe ser una cadena JSON válida.
            // `JSON.stringify()` hace esta conversión por ti.
            body: JSON.stringify(consolidadoResponse),
        });

        // Línea 74: Manejo de errores similar a consolidarFacturacion.
        if (!response.ok) {
            const errorData = await response.json().catch(() => response.text());
            throw new Error(errorData.message || JSON.stringify(errorData) || 'Error al guardar la facturación');
        }

        // Línea 79: Devuelve la respuesta JSON del backend.
        return await response.json();
    } catch (error) {
        console.error('Error en guardarFacturacion:', error);
        throw error;
    }
};

// --- FUNCIONES PARA DESCARGA DE ARCHIVOS EXCEL ---

/**
 * descargarExcelFacturas: Solicita al backend el archivo Excel de facturas para un lote específico y lo descarga en el navegador.
 * @param {number} idLote - El ID del lote de facturación.
 * @returns {Promise<void>} - No devuelve un valor directamente, sino que maneja la descarga.
 */
export const descargarExcelFacturas = async (idLote) => {
    try {
        // Línea 94: Petición GET al endpoint de descarga de facturas, incluyendo el idLote en la URL (Path Variable).
        const response = await fetch(`${API_BASE_URL}/facturacion/descargar-facturas/${idLote}`, {
            method: 'GET',
        });

        // Línea 98: Manejo de errores.
        if (!response.ok) {
            const errorText = await response.text(); // Los errores de descarga a menudo vienen como texto plano.
            throw new Error(errorText || 'Error al descargar el Excel de facturas');
        }

        // Línea 103: Obtiene el cuerpo de la respuesta como un Blob.
        // TEORÍA: Blob (Binary Large Object) es un tipo de objeto de JavaScript que representa datos inmutables y sin procesar.
        // Es ideal para manejar archivos.
        const blob = await response.blob();
        // Línea 105: Crea una URL temporal para el Blob.
        // TEORÍA: window.URL.createObjectURL() crea una cadena de URL corta que representa el objeto Blob en la memoria del navegador.
        // Esta URL puede ser usada como 'href' para un enlace de descarga.
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a'); // Línea 106: Crea un elemento <a> (enlace) de HTML dinámicamente.
        a.href = url; // Línea 107: Establece el atributo 'href' del enlace a la URL del Blob.
        a.download = `facturas_lote_${idLote}.xlsx`; // Línea 108: Establece el atributo 'download', sugiriendo un nombre de archivo para el navegador.
        document.body.appendChild(a); // Línea 109: Añade el enlace oculto al cuerpo del documento.
        a.click(); // Línea 110: Simula un clic en el enlace. Esto dispara la descarga en el navegador.
        a.remove(); // Línea 111: Elimina el enlace del DOM.
        window.URL.revokeObjectURL(url); // Línea 112: Libera la URL de objeto para liberar memoria del navegador. ¡Importante para evitar fugas de memoria!
    } catch (error) {
        console.error('Error en descargarExcelFacturas:', error);
        throw error;
    }
};

/**
 * descargarExcelCapacities: Similar a descargarExcelFacturas, pero para el archivo de capacities.
 * @param {number} idLote - El ID del lote de facturación.
 * @returns {Promise<void>}
 */
export const descargarExcelCapacities = async (idLote) => {
    try {
        const response = await fetch(`${API_BASE_URL}/facturacion/descargar-capacities/${idLote}`, {
            method: 'GET',
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Error al descargar el Excel de capacities');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `capacities_lote_${idLote}.xlsx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error en descargarExcelCapacities:', error);
        throw error;
    }
};

// --- FUNCIONES PARA LA GESTIÓN DEL HISTORIAL DE LOTES ---

/**
 * getAllLotesFacturacion: Obtiene una lista de todos los lotes de facturación guardados en el backend.
 * @returns {Promise<Array>} Una Promesa que se resolverá con una lista (array) de objetos LoteFacturacion.
 */
export const getAllLotesFacturacion = async () => {
    try {
        // Línea 160: Petición GET al endpoint para obtener todos los lotes.
        const response = await fetch(`${API_BASE_URL}/facturacion/lotes`, {
            method: 'GET',
        });

        // Línea 164: Manejo especial para el estado HTTP 204 No Content.
        // TEORÍA: El código 204 indica que la petición fue exitosa, pero no hay contenido para devolver.
        // Esto es común cuando se solicita una lista y está vacía. Es importante manejarlo para
        // que `response.json()` no intente parsear un cuerpo vacío, lo que causaría un error.
        if (response.status === 204) {
            return []; // Devuelve un array vacío en lugar de lanzar un error.
        }

        // Línea 169: Manejo de errores para otros códigos de estado no exitosos.
        if (!response.ok) {
            const errorData = await response.json().catch(() => response.text());
            throw new Error(errorData.message || JSON.stringify(errorData) || 'Error al obtener los lotes de facturación');
        }

        // Línea 174: Devuelve la lista de lotes parseada como JSON.
        return await response.json();
    } catch (error) {
        console.error('Error en getAllLotesFacturacion:', error);
        throw error;
    }
};

/**
 * getConsolidatedResponseForLote: Obtiene el detalle completo (facturas y capacities consolidadas) de un lote específico.
 * @param {number} idLote - El ID del lote a consultar.
 * @returns {Promise<Object>} La Promesa que se resolverá con el objeto FacturacionConsolidadaResponse del lote.
 */
export const getConsolidatedResponseForLote = async (idLote) => {
    try {
        // Línea 189: Petición GET para obtener los detalles de un lote específico por su ID.
        const response = await fetch(`${API_BASE_URL}/facturacion/lotes/${idLote}/consolidado`, {
            method: 'GET',
        });

        // Línea 193: Manejo de errores.
        if (!response.ok) {
            const errorText = await response.text(); // Un 404 Not Found del backend puede venir como texto plano.
            throw new Error(errorText || 'Error al obtener los detalles del lote');
        }

        // Línea 198: Devuelve los detalles del lote parseados como JSON.
        return await response.json();
    } catch (error) {
        console.error('Error en getConsolidatedResponseForLote:', error);
        throw error;
    }
};

export const getFacturasByContractId = async (contractId)  =>
{
    try {
        const response = await fetch(`${API_BASE_URL}/facturacion/facturasbycontractid/${contractId}`, {
            method : 'GET'
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Error al obtener las facturas');
        }
        return await response.json()
    } catch (error) {
        console.error('Error en getFacturasByContractId:', error);
        throw error;
    }

};

export const getAllCompanies = async () => {
    const response = await fetch(`${API_BASE_URL}/companias`, {
        method: 'GET'
    });
    try {
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Error al obtener el listado de compañías')
        }
        return await response.json()
    } catch (error) {
        console.error('Error en getAllCompanies: ', error)
        throw error;
    }


};

export const buscarCompaniasPorNombre = async (nombre) => {
    const response = await fetch(`${API_BASE_URL}/companias/all/nombre?nombre=${encodeURIComponent(nombre)}`, {
        method: 'GET'
    });
    if (!response.ok) {
        const errorText = await  response.text();
        throw new Error(errorText || 'Error al consultar compañías')
    }
    const responseData = response.json()
    return await responseData;

};

export const actualizarCompania = async (id, companiaActualizada) => {
    try {
        console.log("ingresó a la APi " + id)
        const response = await fetch(`${API_BASE_URL}/companias/${id}`, {
            method: 'PUT', // Especifica el método HTTP PUT
            headers: {
                'Content-Type': 'application/json', // Indica que el cuerpo de la solicitud es JSON
                // Si usas autenticación (ej. JWT), añade aquí el token:
                // 'Authorization': `Bearer ${yourAuthToken}`,
            },
            body: JSON.stringify(companiaActualizada), // Convierte el objeto JavaScript a una cadena JSON
        });

        // Manejo de las diferentes respuestas HTTP de tu backend
        if (response.ok) {// 2xx series (200 OK, 204 No Content, etc.)
            const data = await response.json(); // Tu backend devuelve la compañía actualizada en caso de éxito
            return data;
        } else if (response.status === 400) { // Bad Request (ej. nombre duplicado)
            const errorData = await response.json(); // Opcional: si tu backend envía un cuerpo con más detalles
            throw new Error(`Error de validación (400): ${errorData.message || 'Datos inválidos'}`);
        } else if (response.status === 404) { // Not Found (ej. ID de compañía no existe)
            throw new Error(`Compañía con ID ${id} no encontrada (404).`);
        } else if (response.status === 500) { // Internal Server Error
            throw new Error(`Error interno del servidor (500) al actualizar la compañía con ID ${id}.`);
        } else {
            // Para otros códigos de estado no manejados específicamente
            throw new Error(`Error al actualizar compañía (HTTP ${response.status}): ${response.statusText}`);
        }
    } catch (error) {
        console.error(`Error en la API al actualizar la compañía con ID ${id}:`, error);
        throw error; // Propaga el error para que el componente que llama lo maneje
    }
};