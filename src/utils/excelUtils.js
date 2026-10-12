// src/utils/excelUtils.js

import { saveAs } from 'file-saver'; // Importa saveAs para guardar el archivo
import { headerStyle, totalCompanyStyle, totalGeneralStyle, headeCompanyStyle } from './excelStyles';
import * as XLSX from "xlsx-js-style";


/**
 * Genera y descarga un archivo Excel (.xlsx) a partir de un array de objetos JavaScript.
 * @param {Array<Object>} data Array de objetos (filas) a exportar.
 * @param {string} sheetName Nombre de la hoja de cálculo.
 * @param {string} fileName Nombre del archivo a descargar (ej: "mis_datos.xlsx").
 */
export const exportToExcel = (data, sheetName, fileName) => {
    if (!data || data.length === 0) {
        console.warn(`No hay datos para exportar a Excel para ${fileName}`);
        alert('No hay datos para exportar.'); // O maneja esto con un mensaje en la UI
        return;
    }

    // 1. Crear una nueva hoja de cálculo a partir de los datos JSON
    // XLSX.utils.json_to_sheet convierte un array de JSON a una hoja de cálculo.
    // { skipHeader: true } si tu JSON no tiene encabezados y los quieres agregar manualmente
    // { header: ["Col1", "Col2"] } si quieres especificar los encabezados
    const ws = XLSX.utils.json_to_sheet(data);

    // Opcional: Ajustar el ancho de las columnas automáticamente (aproximado)
    const wscols = Object.keys(data[0]).map(key => ({
        wch: Math.max(...data.map(item => String(item[key]).length)) + 2
    }));
    ws['!cols'] = wscols;

    // 2. Crear un nuevo libro de Excel
    const wb = XLSX.utils.book_new();

    // 3. Añadir la hoja de cálculo al libro
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // 4. Escribir el libro en un array de bytes binarios (formato XLSX)
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    // 5. Crear un Blob a partir del array de bytes y guardarlo como un archivo
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    saveAs(blob, fileName); // Guarda el Blob con el nombre de archivo especificado
};

export const exportToExcelCapacities = (capacities, sheetName, fileName) => {

    if (!capacities || capacities.length === 0) {
        alert('No hay datos para exportar.');
        return;
    }

    const ws = XLSX.utils.aoa_to_sheet([]);
    ws['!merges'] = [];

    const lightBlue = "D9EAF7";

    const titleStyle = {
        font: { bold: true },
        fill: { fgColor: { rgb: lightBlue } },
        alignment: { horizontal: "center", vertical: "center" }
    };

    const headerStyle = {
        font: { bold: true },
        fill: { fgColor: { rgb: lightBlue } },
        alignment: { horizontal: "center" }
    };

    const thinBorder = {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" }
    };

    const thickBorder = {
        top: { style: "medium" },
        bottom: { style: "medium" },
        left: { style: "medium" },
        right: { style: "medium" }
    };

    let currentRow = 0;

    // =============================
    // 1️⃣ RESUMEN
    // =============================

    XLSX.utils.sheet_add_aoa(ws, [["RESUMEN CAPACITIES"]], { origin: { r: currentRow, c: 0 } });

    ws['!merges'].push({
        s: { r: currentRow, c: 0 },
        e: { r: currentRow, c: 1 }
    });

    ws[XLSX.utils.encode_cell({ r: currentRow, c: 0 })].s = titleStyle;

    currentRow += 2;

    const resumenStartRow = currentRow;

    XLSX.utils.sheet_add_aoa(ws, [["Contract ID", "Valor a Pagar"]], {
        origin: { r: currentRow, c: 0 }
    });

    for (let i = 0; i < 2; i++) {
        ws[XLSX.utils.encode_cell({ r: currentRow, c: i })].s = {
            ...headerStyle,
            border: thinBorder
        };
    }

    currentRow++;

    capacities.forEach(c => {

        XLSX.utils.sheet_add_aoa(ws, [[c.contractId, c.valorAPagar]], {
            origin: { r: currentRow, c: 0 }
        });

        for (let i = 0; i < 2; i++) {
            ws[XLSX.utils.encode_cell({ r: currentRow, c: i })].s = {
                border: thinBorder
            };
        }

        currentRow++;
    });

    const resumenEndRow = currentRow - 1;

    // Borde externo grueso resumen
    for (let r = resumenStartRow; r <= resumenEndRow; r++) {
        for (let c = 0; c < 2; c++) {
            const cellRef = XLSX.utils.encode_cell({ r, c });
            if (!ws[cellRef]) continue;

            ws[cellRef].s = {
                ...ws[cellRef].s,
                border: {
                    top: r === resumenStartRow ? { style: "medium" } : { style: "thin" },
                    bottom: r === resumenEndRow ? { style: "medium" } : { style: "thin" },
                    left: c === 0 ? { style: "medium" } : { style: "thin" },
                    right: c === 1 ? { style: "medium" } : { style: "thin" }
                }
            };
        }
    }

    currentRow += 3;

    // =============================
    // 2️⃣ DETALLES HORIZONTALES
    // =============================

    let currentCol = 0;
    const tableWidth = 3;

    capacities.forEach(capacity => {

        let rowPointer = currentRow;
        const tableStartRow = rowPointer;

        // ---- TÍTULO ----
        XLSX.utils.sheet_add_aoa(ws, [[`DETALLE ${capacity.contractId}`]], {
            origin: { r: rowPointer, c: currentCol }
        });

        ws['!merges'].push({
            s: { r: rowPointer, c: currentCol },
            e: { r: rowPointer, c: currentCol + tableWidth - 1 }
        });

        ws[XLSX.utils.encode_cell({ r: rowPointer, c: currentCol })].s = titleStyle;

        rowPointer++;

        // ---- ENCABEZADO ----
        XLSX.utils.sheet_add_aoa(ws,
            [["Block id", "Driver name", "Company name"]],
            { origin: { r: rowPointer, c: currentCol } }
        );

        for (let i = 0; i < tableWidth; i++) {
            ws[XLSX.utils.encode_cell({ r: rowPointer, c: currentCol + i })].s = {
                ...headerStyle,
                border: thinBorder
            };
        }

        rowPointer++;

        // ---- FILAS ----
        if (capacity.capacityDTOList?.length > 0) {

            capacity.capacityDTOList.forEach(item => {

                XLSX.utils.sheet_add_aoa(ws, [[
                    item.blockid || '',
                    item.driverName || '',
                    item.compania || ''
                ]], {
                    origin: { r: rowPointer, c: currentCol }
                });

                for (let i = 0; i < tableWidth; i++) {
                    ws[XLSX.utils.encode_cell({ r: rowPointer, c: currentCol + i })].s = {
                        border: thinBorder
                    };
                }

                rowPointer++;
            });

        } else {

            XLSX.utils.sheet_add_aoa(ws, [["Sin viajes asociados"]], {
                origin: { r: rowPointer, c: currentCol }
            });

            ws['!merges'].push({
                s: { r: rowPointer, c: currentCol },
                e: { r: rowPointer, c: currentCol + tableWidth - 1 }
            });

            ws[XLSX.utils.encode_cell({ r: rowPointer, c: currentCol })].s = {
                border: thinBorder
            };

            rowPointer++;
        }

        const tableEndRow = rowPointer - 1;

        // ---- BORDE EXTERNO GRUESO ----
        for (let r = tableStartRow + 1; r <= tableEndRow; r++) {
            for (let c = 0; c < tableWidth; c++) {

                const cellRef = XLSX.utils.encode_cell({ r, c: currentCol + c });
                if (!ws[cellRef]) continue;

                ws[cellRef].s = {
                    ...ws[cellRef].s,
                    border: {
                        top: r === tableStartRow + 1 ? { style: "medium" } : { style: "thin" },
                        bottom: r === tableEndRow ? { style: "medium" } : { style: "thin" },
                        left: c === 0 ? { style: "medium" } : { style: "thin" },
                        right: c === tableWidth - 1 ? { style: "medium" } : { style: "thin" }
                    }
                };
            }
        }

        currentCol += tableWidth + 2;
    });

    ws['!cols'] = Array(50).fill({ wch: 18 });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    saveAs(blob, fileName);
};

/**
 * Genera y descarga un archivo Excel (.xlsx) a partir de una estructura de datos más compleja,
 * permitiendo múltiples tablas con encabezados y totales en la misma hoja.
 * @param {Array<Object>} dataToExport La estructura de datos ya preparada para exportar.
 * Cada objeto en el array representa una fila, con claves como nombres de columna.
 * @param {string} sheetName Nombre de la hoja de cálculo.
 * @param {string} fileName Nombre del archivo a descargar (ej: "mis_datos.xlsx").
 */



export const exportToExcelModified = (dataToExport, sheetName, fileName) => {
    if (!dataToExport || dataToExport.length === 0) {
        console.warn(`No hay datos para exportar a Excel para ${fileName}`);
        alert('No hay datos para exportar.');
        return;
    }

    let totalFacturasGeneral = 0; // Renombramos a 'totalFacturasGeneral' para evitar conflicto con el total por compañía
    // (aunque ya no usaremos el nombre 'totalFacturas' dentro del bucle de compañía)

    const ws = XLSX.utils.aoa_to_sheet([]);
    let currentRow = 0;
    const paddingBetweenCompanyTables = 2; // Padding entre bloques de compañías
    const paddingBetweenDriverTables = 1; // Padding entre tablas de drivers dentro de la misma compañía

    // Agrupamiento anidado: Compañía -> Driver Name
    const groupedByCompanyAndDriver = dataToExport.reduce((acc, item) => {
        const companyName = item['Compañía'];
        const driverName = item['Driver Name'] || 'Sin Conductor Asignado'; // Manejar conductores nulos/vacíos
        if (!acc[companyName]) {
            acc[companyName] = {};
        }
        if (!acc[companyName][driverName]) {
            acc[companyName][driverName] = [];
        }
        acc[companyName][driverName].push(item);
        return acc;
    }, {});

    const sortedCompanyNames = Object.keys(groupedByCompanyAndDriver).sort();
    const allUniqueHeaders = Array.from(new Set(dataToExport.flatMap(Object.keys)));
    const wscols = allUniqueHeaders.map(header => {
        const maxLength = Math.max(
            header.length,
            ...dataToExport.map(item => String(item[header] || '').length)
        );
        return { wch: maxLength + 2 };
    });
    ws['!cols'] = wscols;

    sortedCompanyNames.forEach((companyName, companyIndex) => {
        const driversInCompany = groupedByCompanyAndDriver[companyName];
        const sortedDriverNames = Object.keys(driversInCompany).sort();

        let totalValorCurrentCompany = 0; // Total para la compañía actual (suma de sus conductores)

        let companyPercentage = 0;
        const firstDriverName = sortedDriverNames[0];
        if (firstDriverName && driversInCompany[firstDriverName] && driversInCompany[firstDriverName].length > 0) {

            companyPercentage = parseFloat(driversInCompany[firstDriverName][0]['Raw Porcentaje Value (Hidden)']) || 0;
        }
        const companyTitleRowIndex = currentRow + 1;
        XLSX.utils.sheet_add_aoa(
            ws,
            [[`Facturas para Compañía: ${companyName} (Porcentaje: ${companyPercentage.toFixed(2)}%)`]], // <-- ¡Aquí agregamos el porcentaje!
            { origin: `A${companyTitleRowIndex}` }
        );
        currentRow += 1;

        const companyTitleCellAddress = XLSX.utils.encode_cell({ c: 0, r: companyTitleRowIndex -1 });
        if (!ws[companyTitleCellAddress]) ws[companyTitleCellAddress] = {};
        ws[companyTitleCellAddress].s = headeCompanyStyle;
        // --- INICIO DE LA MODIFICACIÓN CLAVE PARA COMBINAR CELDAS ---
        // 1. Asegúrate de que '!merges' exista en la hoja
        if (!ws['!merges']) ws['!merges'] = [];
        // 2. Define el rango de celdas a combinar
        // La celda A[companyTitleRowIndex] hasta la última columna de los encabezados (allUniqueHeaders.length - 1)
        const mergeRange = {
            s: { c: 0, r: companyTitleRowIndex - 1 }, // Celda inicial (columna 0, fila del título)
            e: { c: allUniqueHeaders.length - 1, r: companyTitleRowIndex - 1 } // Celda final (última columna, misma fila)
        };
        // 3. Agrega el rango al array '!merges'
        ws['!merges'].push(mergeRange);
        // --- FIN DE LA MODIFICACIÓN CLAVE ---


        // Bucle para cada Driver dentro de la Compañía
        sortedDriverNames.forEach((driverName, driverIndex) => {
            const driverFacturas = driversInCompany[driverName];

            // Título del Driver
            const driverTitleRowIndex = currentRow + 1;
            XLSX.utils.sheet_add_aoa(ws, [[`Conductor: ${driverName}`]], { origin: `A${driverTitleRowIndex}` });
            currentRow += 1;

            // (Opcional: puedes definir un estilo para el título del conductor, similar a companyTitleStyle)
            // const driverTitleStyle = { font: { bold: true, sz: 12 }, fill: { fgColor: { rgb: "FFCCEEFF" } } };
            // const driverTitleCellAddress = XLSX.utils.encode_cell({ c: 0, r: driverTitleRowIndex -1 });
            // if (!ws[driverTitleCellAddress]) ws[driverTitleCellAddress] = {};
            // ws[driverTitleCellAddress].s = driverTitleStyle;


            // Encabezados de la tabla del Driver (serán los mismos que allUniqueHeaders)
            const headers = allUniqueHeaders.slice(0,-1); // Usamos todos los encabezados posibles
            const headerStartRow = currentRow + 1;
            XLSX.utils.sheet_add_aoa(ws, [headers], { origin: `A${headerStartRow}` });
            currentRow += 1;

            // Aplicar estilo a los encabezados
            headers.forEach((header, colIndex) => {
                const cellAddress = XLSX.utils.encode_cell({ c: colIndex, r: headerStartRow -1 });
                if (!ws[cellAddress]) ws[cellAddress] = {};
                ws[cellAddress].s = headerStyle;
            });

            // Filas de Datos del Driver
            const dataRows = driverFacturas.map(factura =>
                headers.map(header => factura[header] !== undefined && factura[header] !== null ? factura[header] : '')
            );
            XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: `A${currentRow + 1}` });
            currentRow += driverFacturas.length;

            // Calcular Total para el Driver
            const totalValorDriver = driverFacturas.reduce((sum, factura) => sum + (parseFloat(factura['Total a pagar']) || 0), 0);
            totalValorCurrentCompany += totalValorDriver; // Sumar al total de la compañía

            // Fila de Total para el Driver
            const totalDriverRow = new Array(headers.length).fill('');
            const valorColIndex = headers.indexOf('Total a pagar');

            const totalDriverRowIndex = currentRow + 1;

            if (valorColIndex !== -1) {
                totalDriverRow[valorColIndex] = totalValorDriver; // Valor como número
            }
            totalDriverRow[0] = `Total para ${driverName}:`; // Etiqueta en la primera columna

            XLSX.utils.sheet_add_aoa(ws, [totalDriverRow], { origin: `A${totalDriverRowIndex}` });
            currentRow += 1;

            // Aplicar estilo a la fila de total del Driver (reutilizamos totalCompanyStyle o creamos uno nuevo)
            for (let i = 0; i < headers.length; i++) {
                const cellAddress = XLSX.utils.encode_cell({ c: i, r: totalDriverRowIndex -1 });
                if (ws[cellAddress]) {
                    if (!ws[cellAddress].s) ws[cellAddress].s = {};
                    Object.assign(ws[cellAddress].s, totalCompanyStyle); // Puedes usar un nuevo estilo como totalDriverStyle
                }
            }

            // Añadir padding entre tablas de drivers (si no es el último driver)
            if (driverIndex < sortedDriverNames.length - 1) {
                currentRow += paddingBetweenDriverTables;
            }
        }); // Fin bucle forEach de drivers

        // Fila de Total General para la Compañía
        // Esta fila debe aparecer después de todas las tablas de conductores de la compañía
        currentRow += paddingBetweenDriverTables; // Añade un padding extra antes del total de la compañía para separarlo de la última tabla de driver
        const totalCompanyRow = new Array(allUniqueHeaders.length).fill('');
        const valorColIndexGlobal = allUniqueHeaders.indexOf('Valor');

        const totalCompanyFinalRowIndex = currentRow + 1;

        if (valorColIndexGlobal !== -1) {
            totalCompanyRow[valorColIndexGlobal -1] = `Total para Compañía ${companyName}:`; // Etiqueta
            totalCompanyRow[valorColIndexGlobal] = totalValorCurrentCompany; // Valor como número
        } else {
            totalCompanyRow[0] = `Total para Compañía ${companyName}:`;
            totalCompanyRow[1] = totalValorCurrentCompany;
        }
        XLSX.utils.sheet_add_aoa(ws, [totalCompanyRow], { origin: `A${totalCompanyFinalRowIndex}` });
        currentRow += 1;

        // Aplicar estilo a la fila de total general de la Compañía
        for (let i = 0; i < allUniqueHeaders.length; i++) {
            const cellAddress = XLSX.utils.encode_cell({ c: i, r: totalCompanyFinalRowIndex -1 });
            if (ws[cellAddress]) {
                if (!ws[cellAddress].s) ws[cellAddress].s = {};
                Object.assign(ws[cellAddress].s, totalGeneralStyle); // Puedes usar un nuevo estilo como companyTotalOverallStyle
            }
        }

        totalFacturasGeneral += totalValorCurrentCompany; // Sumar al total general de todo el archivo

        // Añadir padding entre bloques de compañías (si no es la última compañía)
        if (companyIndex < sortedCompanyNames.length - 1) {
            currentRow += paddingBetweenCompanyTables;
        }
    }); // Fin bucle forEach de compañías

    // Fila de Total General de todo el archivo
    currentRow += paddingBetweenCompanyTables; // Añade un padding extra antes del total general final
    const finalTotalRow = new Array(allUniqueHeaders.length).fill('');
    const valorColIndexGlobalFinal = allUniqueHeaders.indexOf('Valor');

    const finalTotalRowIndex = currentRow + 1;

    if (valorColIndexGlobalFinal !== -1) {
        finalTotalRow[valorColIndexGlobalFinal -1] = 'TOTAL GENERAL DE FACTURACIÓN:';
        finalTotalRow[valorColIndexGlobalFinal] = totalFacturasGeneral; // Valor como NÚMERO
    } else {
        finalTotalRow[0] = 'TOTAL GENERAL DE FACTURACIÓN:';
        finalTotalRow[1] = totalFacturasGeneral;
    }

    XLSX.utils.sheet_add_aoa(ws, [finalTotalRow], { origin: `A${finalTotalRowIndex}` });
    currentRow += 1;

    // Aplicar estilo a la fila del total general final
    for (let i = 0; i < allUniqueHeaders.length; i++) {
        const cellAddress = XLSX.utils.encode_cell({ c: i, r: finalTotalRowIndex -1 });
        if (ws[cellAddress]) {
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            // Puedes usar un estilo aún más llamativo para el total final
            Object.assign(ws[cellAddress].s, totalGeneralStyle);
        }
    }

    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: allUniqueHeaders.length - 1, r: currentRow - 1 } });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, fileName);
};

export const exportToExcelModified2_old = (dataToExport, sheetName, fileName) => {
    // Valida si hay datos para exportar
    if (!dataToExport || dataToExport.length === 0) {
        console.warn(`No hay datos para exportar a Excel para ${fileName}`);
        alert('No hay datos para exportar.');
        return;
    }

    const ws = XLSX.utils.aoa_to_sheet([]);
    let currentRow = 0; // Controla la fila actual en la hoja de Excel
    const paddingBetweenCompanyTables = 2; // Filas de separación entre bloques de compañías
    const paddingBetweenDriverTables = 1; // Filas de separación entre tablas de drivers dentro de la misma compañía

    // Agrupamiento anidado de los datos: Primero por Compañía, luego por Driver Name
    const groupedByCompanyAndDriver = dataToExport.reduce((acc, item) => {
        const companyName = item['Compañía'];
        const driverName = item['Driver Name'] || 'Sin Conductor Asignado'; // Maneja conductores nulos/vacíos
        if (!acc[companyName]) {
            acc[companyName] = {}; // Inicializa el objeto para la compañía si no existe
        }
        if (!acc[companyName][driverName]) {
            acc[companyName][driverName] = []; // Inicializa el array para el driver si no existe
        }
        acc[companyName][driverName].push(item); // Agrega la factura al driver
        return acc;
    }, {});

    // Ordena los nombres de las compañías alfabéticamente
    const sortedCompanyNames = Object.keys(groupedByCompanyAndDriver).sort();
    // Obtiene todos los encabezados únicos de los datos para asegurar que las columnas existen
    const allUniqueHeaders = Array.from(new Set(dataToExport.flatMap(Object.keys)));

    // Define los encabezados que realmente se mostrarán en las tablas del Excel
    // Excluye la columna 'Raw Porcentaje Value (Hidden)' para que no aparezca en el reporte
    const headersForDisplay = allUniqueHeaders.filter(header => header !== 'Raw Porcentaje Value (Hidden)');

    // Calcula y establece el ancho de las columnas en la hoja de Excel
    const wscols = allUniqueHeaders.map(header => {
        const maxLength = Math.max(
            header.length,
            ...dataToExport.map(item => String(item[header] || '').length)
        );
        return { wch: maxLength + 2 }; // Añade un poco de espacio extra
    });
    ws['!cols'] = wscols; // Aplica los anchos a la hoja de trabajo

    // *** NUEVA VARIABLE: Para guardar las referencias de las celdas de los totales de cada compañía ***
    const companyTotalsCellRefs = [];

    // Itera sobre cada compañía para generar su sección en el Excel
    sortedCompanyNames.forEach((companyName, companyIndex) => {
        const driversInCompany = groupedByCompanyAndDriver[companyName];
        const sortedDriverNames = Object.keys(driversInCompany).sort();

        // *** NUEVA VARIABLE: Para guardar las referencias de las celdas de los totales de cada driver dentro de la compañía ***
        const driverTotalsCellRefs = [];

        // Extrae el porcentaje de la compañía (asumiendo que es el mismo para todas sus facturas)
        let companyPercentage = 0;
        const firstDriverName = sortedDriverNames[0];
        if (firstDriverName && driversInCompany[firstDriverName] && driversInCompany[firstDriverName].length > 0) {
            companyPercentage = parseFloat(driversInCompany[firstDriverName][0]['Raw Porcentaje Value (Hidden)']) || 0;
        }

        // Fila del título de la Compañía
        const companyTitleRowIndex = currentRow + 1;
        XLSX.utils.sheet_add_aoa(
            ws,
            [[`Facturas para Compañía: ${companyName} (Porcentaje: ${companyPercentage.toFixed(2)}%)`]],
            { origin: `A${companyTitleRowIndex}` }
        );
        currentRow += 1;

        // Aplica estilo al título de la Compañía
        const companyTitleCellAddress = XLSX.utils.encode_cell({ c: 0, r: companyTitleRowIndex - 1 });
        if (!ws[companyTitleCellAddress]) ws[companyTitleCellAddress] = {};
        ws[companyTitleCellAddress].s = headeCompanyStyle;

        // Combina celdas para el título de la Compañía
        if (!ws['!merges']) ws['!merges'] = [];
        const mergeRange = {
            s: { c: 0, r: companyTitleRowIndex - 1 },
            e: { c: headersForDisplay.length - 1, r: companyTitleRowIndex - 1 }
        };
        ws['!merges'].push(mergeRange);


        // Itera sobre cada Driver dentro de la Compañía
        sortedDriverNames.forEach((driverName, driverIndex) => {
            const driverFacturas = driversInCompany[driverName];


            // Título del Driver
            const driverTitleRowIndex = currentRow + 1;
            XLSX.utils.sheet_add_aoa(ws, [[`Conductor: ${driverName}`]], { origin: `A${driverTitleRowIndex}` });
            currentRow += 1;

            // Encabezados de la tabla del Driver
            // Se añaden en la siguiente fila disponible después del título
            const headerStartRow = currentRow + 1;
            XLSX.utils.sheet_add_aoa(ws, [headersForDisplay], { origin: `A${headerStartRow}` });
            currentRow = headerStartRow; // Actualiza currentRow a la fila de los encabezados

            // Aplica estilo a los encabezados
            headersForDisplay.forEach((header, colIndex) => {
                const cellAddress = XLSX.utils.encode_cell({ c: colIndex, r: headerStartRow - 1 });
                if (!ws[cellAddress]) ws[cellAddress] = {};
                ws[cellAddress].s = headerStyle;
            });

            // Fila donde comenzarán los DATOS de las facturas para este driver
            // Es la siguiente fila después de los encabezados
            const driverDataStartRow = currentRow + 1; // <-- ¡CORRECCIÓN CRÍTICA AQUÍ!

            // Filas de Datos del Driver
            const dataRows = driverFacturas.map((factura, factIndex) => {
                const rowData = headersForDisplay.map(header => {
                    if (header === 'Total a pagar') {
                        const valorPagadoAmazonColIndex = headersForDisplay.indexOf('Valor pagado amazon');
                        const porcentajeColIndex = headersForDisplay.indexOf('Porcentaje');

                        // Calcula la fila actual de la factura en Excel
                        const facturaRow = driverDataStartRow + factIndex; // Excel usa índices de fila 1-based

                        // Construye la fórmula de Excel para "Total a pagar" (Ej: =H2-I2-J2)
                        const valorCellRef = XLSX.utils.encode_cell({ c: valorPagadoAmazonColIndex, r: facturaRow - 1 });
                        const porcentajeCellRef = XLSX.utils.encode_cell({ c: porcentajeColIndex, r: facturaRow - 1 });

                        let formula = `=${valorCellRef}-${porcentajeCellRef}`;

                        return { f: formula }; // Objeto { f: formula } para XLSX
                    }
                    // Para otras columnas, devuelve el valor directo
                    return factura[header] !== undefined && factura[header] !== null ? factura[header] : '';
                });
                return rowData;
            });
            // Añade las filas de datos a la hoja de Excel
            XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: `A${driverDataStartRow}` });
            currentRow += driverFacturas.length; // Actualiza la fila actual

            // Fila de Total para el Driver
            const totalDriverRow = new Array(headersForDisplay.length).fill('');
            const totalAPagarColIndex = headersForDisplay.indexOf('Total a pagar'); // Índice de la columna 'Total a pagar'
            const totalDriverRowIndex = currentRow + 1; // Fila donde irá el total de este driver

            if (totalAPagarColIndex !== -1) {
                // Rango de celdas 'Total a pagar' para sumar para este driver
                const startCell = XLSX.utils.encode_cell({ c: totalAPagarColIndex, r: driverDataStartRow - 1 }); // Primera fila de DATOS
                const endCell = XLSX.utils.encode_cell({ c: totalAPagarColIndex, r: totalDriverRowIndex - 2 }); // Última fila de DATOS
                const sumFormula = `=SUM(${startCell}:${endCell})`;
                totalDriverRow[totalAPagarColIndex] = { f: sumFormula }; // Celda con la fórmula de suma

                // *** NUEVO: Guarda la referencia de la celda de total del driver ***
                driverTotalsCellRefs.push(XLSX.utils.encode_cell({ c: totalAPagarColIndex, r: totalDriverRowIndex - 1 }));
            }
            // Etiqueta del total del driver en la primera columna
            totalDriverRow[0] = `Total para ${driverName}:`;

            // Añade la fila de total del driver a la hoja de Excel
            XLSX.utils.sheet_add_aoa(ws, [totalDriverRow], { origin: `A${totalDriverRowIndex}` });
            currentRow += 1; // Actualiza la fila actual

            // Aplica estilo a la fila de total del Driver
            for (let i = 0; i < headersForDisplay.length; i++) {
                const cellAddress = XLSX.utils.encode_cell({ c: i, r: totalDriverRowIndex - 1 });
                if (ws[cellAddress]) {
                    if (!ws[cellAddress].s) ws[cellAddress].s = {};
                    Object.assign(ws[cellAddress].s, totalCompanyStyle);
                }
            }

            // Añade padding entre tablas de drivers si no es el último driver
            if (driverIndex < sortedDriverNames.length - 1) {
                currentRow += paddingBetweenDriverTables;
            }
        }); // Fin bucle forEach de drivers

        // Fila de Total General para la Compañía
        currentRow += paddingBetweenDriverTables; // Añade padding extra antes del total de la compañía
        const totalCompanyRow = new Array(headersForDisplay.length).fill('');
        const totalAPagarColIndexGlobal = headersForDisplay.indexOf('Total a pagar'); // Índice para la columna 'Total a pagar'

        const totalCompanyFinalRowIndex = currentRow + 1; // Fila donde irá el total de la compañía

        if (totalAPagarColIndexGlobal !== -1) {
            totalCompanyRow[0] = `TOTAL A PAGAR A COMPAÑÍA ${companyName}:`; // Etiqueta en la primera columna

            // *** CAMBIO CLAVE: Total de Compañía como SUMA de los totales de sus drivers ***
            if (driverTotalsCellRefs.length > 0) {
                const sumDriversFormula = `=SUM(${driverTotalsCellRefs.join(',')})`; // Suma todas las referencias de drivers
                totalCompanyRow[totalAPagarColIndexGlobal] = { f: sumDriversFormula };
            } else {
                totalCompanyRow[totalAPagarColIndexGlobal] = 0; // Si no hay drivers, el total es 0
            }
            // *** NUEVO: Guarda la referencia de la celda de total de la compañía ***
            companyTotalsCellRefs.push(XLSX.utils.encode_cell({ c: totalAPagarColIndexGlobal, r: totalCompanyFinalRowIndex - 1 }));

        } else {
            totalCompanyRow[0] = `TOTAL A PAGAR A COMPAÑÍA ${companyName}:`;
            totalCompanyRow[1] = 0; // Si no hay columna, el total es 0
        }
        XLSX.utils.sheet_add_aoa(ws, [totalCompanyRow], { origin: `A${totalCompanyFinalRowIndex}` });
        currentRow += 1; // Actualiza la fila actual

        // Aplica estilo a la fila de total general de la Compañía
        for (let i = 0; i < headersForDisplay.length; i++) {
            const cellAddress = XLSX.utils.encode_cell({ c: i, r: totalCompanyFinalRowIndex - 1 });
            if (ws[cellAddress]) {
                if (!ws[cellAddress].s) ws[cellAddress].s = {};
                Object.assign(ws[cellAddress].s, totalGeneralStyle);
            }
        }

        // Ya no necesitamos acumular totalValorCurrentCompany aquí, la fórmula lo hará
        // totalFacturasGeneral += totalValorCurrentCompany;

        // Añade padding entre bloques de compañías si no es la última compañía
        if (companyIndex < sortedCompanyNames.length - 1) {
            currentRow += paddingBetweenCompanyTables;
        }
    }); // Fin bucle forEach de compañías

    // Fila de Total General de todo el archivo
    currentRow += paddingBetweenCompanyTables; // Añade padding extra antes del total general final
    const finalTotalRow = new Array(headersForDisplay.length).fill('');
    const totalAPagarColIndexGlobalFinal = headersForDisplay.indexOf('Total a pagar');

    const finalTotalRowIndex = currentRow + 1; // Fila donde irá el total general final

    if (totalAPagarColIndexGlobalFinal !== -1) {
        finalTotalRow[0] = 'TOTAL GENERAL DE FACTURACIÓN:';
        // *** CAMBIO CLAVE: Total General como SUMA de los totales de todas las compañías ***
        if (companyTotalsCellRefs.length > 0) {
            const sumCompaniesFormula = `=SUM(${companyTotalsCellRefs.join(',')})`;
            finalTotalRow[totalAPagarColIndexGlobalFinal] = { f: sumCompaniesFormula };
        } else {
            finalTotalRow[totalAPagarColIndexGlobalFinal] = 0; // Si no hay compañías, el total es 0
        }
    } else {
        finalTotalRow[0] = 'TOTAL GENERAL DE FACTURACIÓN:';
        finalTotalRow[1] = 0; // Si no hay columna, el total es 0
    }

    XLSX.utils.sheet_add_aoa(ws, [finalTotalRow], { origin: `A${finalTotalRowIndex}` });
    currentRow += 1; // Actualiza la fila actual

    // Aplica estilo a la fila del total general final
    for (let i = 0; i < headersForDisplay.length; i++) {
        const cellAddress = XLSX.utils.encode_cell({ c: i, r: finalTotalRowIndex - 1 });
        if (ws[cellAddress]) {
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            Object.assign(ws[cellAddress].s, totalGeneralStyle);
        }
    }

    // Ajusta el rango total de la hoja de trabajo para incluir todas las celdas utilizadas
    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: headersForDisplay.length - 1, r: currentRow - 1 } });

    // Crea un nuevo libro de Excel y añade la hoja de trabajo
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Escribe el libro de Excel en un array buffer y luego crea un Blob para la descarga
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, fileName); // Guarda el archivo
};

export const exportToExcelModified2 = (dataToExport, sheetName, fileName) => {
    if (!dataToExport || dataToExport.length === 0) {
        console.warn(`No hay datos para exportar a Excel para ${fileName}`);
        alert('No hay datos para exportar.');
        return;
    }

    const ws = XLSX.utils.aoa_to_sheet([]);
    let currentRow = 0;
    const paddingBetweenCompanyTables = 2;
    const paddingBetweenDriverTables = 1;

    // Agrupamiento inicial
    const groupedByCompanyAndDriver = dataToExport.reduce((acc, item) => {
        const companyName = item['Compañía'];
        const driverName = item['Driver Name'] || 'Sin Conductor Asignado';
        if (!acc[companyName]) acc[companyName] = {};
        if (!acc[companyName][driverName]) acc[companyName][driverName] = [];
        acc[companyName][driverName].push(item);
        return acc;
    }, {});

    const sortedCompanyNames = Object.keys(groupedByCompanyAndDriver).sort();
    const allUniqueHeaders = Array.from(new Set(dataToExport.flatMap(Object.keys)));
    const headersForDisplay = allUniqueHeaders.filter(header => header !== 'Raw Porcentaje Value (Hidden)');

    // CONFIGURACIÓN DE COLUMNAS NUMÉRICAS (Agrega aquí cualquier otra que deba sumarse)
    const columnsToSum = ['Valor pagado amazon', 'Porcentaje', 'Total a pagar', 'Costo estimado'];

    // Ancho de columnas
    ws['!cols'] = allUniqueHeaders.map(header => ({
        wch: Math.max(header.length, ...dataToExport.map(item => String(item[header] || '').length)) + 2
    }));

    // Acumuladores de referencias para fórmulas de jerarquía superior
    const globalCompanyTotalsRefs = {}; // Para el TOTAL GENERAL (suma de compañías)

    sortedCompanyNames.forEach((companyName, companyIndex) => {
        const driversInCompany = groupedByCompanyAndDriver[companyName];
        const sortedDriverNames = Object.keys(driversInCompany).sort();

        const companyDriverTotalsRefs = {}; // Para el TOTAL COMPAÑÍA (suma de drivers)

        // 1. Título de Compañía
        const companyTitleRowIdx = currentRow;
        XLSX.utils.sheet_add_aoa(ws, [[`Facturas para Compañía: ${companyName}`]], { origin: `A${companyTitleRowIdx + 1}` });

        const titleAddr = XLSX.utils.encode_cell({ c: 0, r: companyTitleRowIdx });
        if (!ws[titleAddr]) ws[titleAddr] = {};
        ws[titleAddr].s = headeCompanyStyle;

        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push({ s: { c: 0, r: companyTitleRowIdx }, e: { c: headersForDisplay.length - 1, r: companyTitleRowIdx } });
        currentRow += 1;

        sortedDriverNames.forEach((driverName, driverIndex) => {
            // 2. Título de Conductor
            XLSX.utils.sheet_add_aoa(ws, [[`Conductor: ${driverName}`]], { origin: `A${currentRow + 1}` });
            currentRow += 1;

            // 3. Encabezados de tabla
            const headerRowIdx = currentRow;
            XLSX.utils.sheet_add_aoa(ws, [headersForDisplay], { origin: `A${headerRowIdx + 1}` });
            headersForDisplay.forEach((_, colIdx) => {
                const addr = XLSX.utils.encode_cell({ c: colIdx, r: headerRowIdx });
                if (!ws[addr]) ws[addr] = {};
                ws[addr].s = headerStyle;
            });
            currentRow += 1;

            const driverDataStartRow = currentRow; // Primera fila de datos (0-indexed)

            // 4. Filas de Datos con fórmula interna para "Total a pagar"
            const dataRows = driversInCompany[driverName].map((factura, factIdx) => {
                return headersForDisplay.map(header => {
                    if (header === 'Total a pagar') {
                        const vIdx = headersForDisplay.indexOf('Valor pagado amazon');
                        const pIdx = headersForDisplay.indexOf('Porcentaje');
                        const fRow = driverDataStartRow + factIdx;

                        const vRef = XLSX.utils.encode_cell({ c: vIdx, r: fRow });
                        const pRef = XLSX.utils.encode_cell({ c: pIdx, r: fRow });

                        return { f: `${vRef}-${pRef}` };
                    }
                    return factura[header] ?? '';
                });
            });

            XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: `A${driverDataStartRow + 1}` });

            // Resalta en morado "Costo estimado" cuando no es cero y difiere de "Valor pagado amazon"
            const costoIdx = headersForDisplay.indexOf('Costo estimado');
            if (costoIdx !== -1) {
                driversInCompany[driverName].forEach((factura, factIdx) => {
                    const costo = Number(factura['Costo estimado']) || 0;
                    const pagado = Number(factura['Valor pagado amazon']) || 0;
                    if (costo !== 0 && Math.abs(costo - pagado) > 0.005) {
                        const addr = XLSX.utils.encode_cell({ c: costoIdx, r: driverDataStartRow + factIdx });
                        if (!ws[addr]) ws[addr] = { t: 'n', v: costo };
                        ws[addr].s = { ...(ws[addr].s || {}), fill: { patternType: 'solid', fgColor: { rgb: 'B57EDC' } } };
                    }
                });
            }

            currentRow += dataRows.length;

            // 5. FILA TOTAL CONDUCTOR (Suma el rango de sus datos)
            const totalDriverRowIdx = currentRow;
            const totalDriverRow = new Array(headersForDisplay.length).fill('');
            totalDriverRow[0] = `Total ${driverName}:`;

            headersForDisplay.forEach((header, colIdx) => {
                if (columnsToSum.includes(header)) {
                    const startRange = XLSX.utils.encode_cell({ c: colIdx, r: driverDataStartRow });
                    const endRange = XLSX.utils.encode_cell({ c: colIdx, r: totalDriverRowIdx - 1 });

                    // Fórmula: SUMA(A1:A10)
                    totalDriverRow[colIdx] = { f: `SUM(${startRange}:${endRange})` };

                    // Guardamos la ubicación de esta celda para la suma de la Compañía
                    if (!companyDriverTotalsRefs[colIdx]) companyDriverTotalsRefs[colIdx] = [];
                    companyDriverTotalsRefs[colIdx].push(XLSX.utils.encode_cell({ c: colIdx, r: totalDriverRowIdx }));
                }
            });

            XLSX.utils.sheet_add_aoa(ws, [totalDriverRow], { origin: `A${totalDriverRowIdx + 1}` });

            // Estilos del total del conductor
            for (let i = 0; i < headersForDisplay.length; i++) {
                const addr = XLSX.utils.encode_cell({ c: i, r: totalDriverRowIdx });
                if (!ws[addr]) ws[addr] = {};
                ws[addr].s = totalCompanyStyle;
            }
            currentRow += 1;

            if (driverIndex < sortedDriverNames.length - 1) currentRow += paddingBetweenDriverTables;
        });

        // 6. FILA TOTAL COMPAÑÍA (Suma de las celdas de totales de sus conductores)
        currentRow += paddingBetweenDriverTables;
        const totalCompRowIdx = currentRow;
        const totalCompanyRow = new Array(headersForDisplay.length).fill('');
        totalCompanyRow[3] = `TOTAL A PAGAR A COMPAÑÍA ${companyName}:`;

        headersForDisplay.forEach((header, colIdx) => {
            if (columnsToSum.includes(header) && companyDriverTotalsRefs[colIdx]) {
                // Fórmula: SUMA(CeldaTotalDriver1, CeldaTotalDriver2...)
                const formula = `SUM(${companyDriverTotalsRefs[colIdx].join(',')})`;
                totalCompanyRow[colIdx] = { f: formula };

                // Guardamos la ubicación de esta celda para el Total General Final
                if (!globalCompanyTotalsRefs[colIdx]) globalCompanyTotalsRefs[colIdx] = [];
                globalCompanyTotalsRefs[colIdx].push(XLSX.utils.encode_cell({ c: colIdx, r: totalCompRowIdx }));
            }
        });

        XLSX.utils.sheet_add_aoa(ws, [totalCompanyRow], { origin: `A${totalCompRowIdx + 1}` });

        // Combina las celdas D:G de la etiqueta de total de compañía
        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push({ s: { c: 3, r: totalCompRowIdx }, e: { c: 6, r: totalCompRowIdx } });

        // Estilos del total de compañía
        for (let i = 0; i < headersForDisplay.length; i++) {
            const addr = XLSX.utils.encode_cell({ c: i, r: totalCompRowIdx });
            if (!ws[addr]) ws[addr] = {};
            ws[addr].s = totalGeneralStyle;
        }
        currentRow += 1;

        if (companyIndex < sortedCompanyNames.length - 1) currentRow += paddingBetweenCompanyTables;
    });

    // 7. FILA TOTAL GENERAL FINAL (Suma de las celdas de totales de todas las compañías)
    currentRow += paddingBetweenCompanyTables;
    const finalRowIdx = currentRow;
    const finalTotalRow = new Array(headersForDisplay.length).fill('');
    finalTotalRow[0] = 'TOTAL GENERAL REPORTADO:';

    headersForDisplay.forEach((header, colIdx) => {
        if (columnsToSum.includes(header) && globalCompanyTotalsRefs[colIdx]) {
            const formula = `SUM(${globalCompanyTotalsRefs[colIdx].join(',')})`;
            finalTotalRow[colIdx] = { f: formula };
        }
    });

    XLSX.utils.sheet_add_aoa(ws, [finalTotalRow], { origin: `A${finalRowIdx + 1}` });

    // Estilos del total general
    for (let i = 0; i < headersForDisplay.length; i++) {
        const addr = XLSX.utils.encode_cell({ c: i, r: finalRowIdx });
        if (!ws[addr]) ws[addr] = {};
        ws[addr].s = totalGeneralStyle;
    }
    currentRow += 1;

    // Ajustes finales y exportación
    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: headersForDisplay.length - 1, r: currentRow - 1 } });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, fileName);
};
