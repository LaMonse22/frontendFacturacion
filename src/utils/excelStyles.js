// src/utils/excelStyles.js

/**
 * Define los estilos de celda para la exportación a Excel.
 * Estos estilos son objetos compatibles con la librería 'xlsx'.
 */

export const headerStyle = {
    font: { bold: true, color: { rgb: "FF000000" } }, // Negrilla, color de texto negro
    fill: { fgColor: { rgb: "FFD9E1F2" } }          // Color de fondo azul claro
};

export const totalCompanyStyle = {
    font: { bold: true, color: { rgb: "FF000000" } }, // Negrilla, color de texto negro
    fill: { fgColor: { rgb: "FFC6E0B4" } }          // Color de fondo verde claro
};

export const totalGeneralStyle = {
    font: { bold: true, color: { rgb: "FF000000" } }, // Negrilla, color de texto negro
    fill: { fgColor: { rgb: "FFFFC000" } }          // Color de fondo naranja/amarillo
};

export const headeCompanyStyle = {
    font: { bold: true, color: { rgb: "FF000000" } }, // Negrilla, color de texto negro
    fill: { fgColor: { rgb: "FFFF00" } },
    alignment: { horizontal: "center" }
};
// Si necesitas más estilos en el futuro, puedes añadirlos aquí.
// Por ejemplo, un estilo para celdas de datos, o para errores.
/*
export const dataCellStyle = {
    font: { name: "Arial", sz: 10 },
    border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" }
    }
};
*/