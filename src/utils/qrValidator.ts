/**
 * Validador de códigos QR para la aplicación Salida de Planta
 * Gárate Hermanos
 * 
 * Validaciones antes de enviar al endpoint:
 - Eliminar espacios al inicio y final
 - Validar que no esté vacío
 - Evitar enviar valores nulos
 - No transformar a mayúsculas (mantener identificador original)
 - Verificar que tenga formato esperado (GAR-XXX)
 */

export const QR_VALIDATION_RESULT = {
  VALIDO: "valido",
  VACIO: "vacio",
  FORMATO_INVALIDO: "formato_invalido",
  URL_DETECTADA: "url_detectada",
};

/**
 * Valida un código QR leído
 * @param codigo El código leído del QR
 * @returns Resultado de la validación
 */
export function validarQR(codigo: string | null | undefined): 
  | { tipo: typeof QR_VALIDATION_RESULT.VALIDO; codigoLimpio: string }
  | { tipo: typeof QR_VALIDATION_RESULT.VACIO; motivo: string }
  | { tipo: typeof QR_VALIDATION_RESULT.FORMATO_INVALIDO; motivo: string }
  | { tipo: typeof QR_VALIDATION_RESULT.URL_DETECTADA; url: string } {

  // Verificar que no sea nulo o undefined
  if (!codigo) {
    return { tipo: QR_VALIDATION_RESULT.VACIO, motivo: "Código QR vacío" };
  }

  // Eliminar espacios al inicio y final
  const codigoLimpio = codigo.trim();

  // Validar que no esté vacío después de limpiar
  if (codigoLimpio.length === 0) {
    return { tipo: QR_VALIDATION_RESULT.VACIO, motivo: "Código QR solo contiene espacios" };
  }

  // Verificar si contiene una URL (empieza con http:// o https://)
  const urlPattern = /^https?:\/\//i;
  if (urlPattern.test(codigoLimpio)) {
    return { tipo: QR_VALIDATION_RESULT.URL_DETECTADA, url: codigoLimpio };
  }

  // Validar formato esperado: GAR- seguido de números
  // Aceptar: GAR-001, GAR-071, GAR-401, GAR-1200, etc.
  const garPattern = /^GAR-\d+$/;
  if (!garPattern.test(codigoLimpio)) {
    return { tipo: QR_VALIDATION_RESULT.FORMATO_INVALIDO, 
      motivo: `Formato inválido: "${codigoLimpio}". Se esperan códigos como GAR-001, GAR-071, etc.` };
  }

  return { tipo: QR_VALIDATION_RESULT.VALIDO, codigoLimpio };
}

/**
 * Formatea una fecha para mostrar en la UI
 * @param fechaStr Fecha en formato ISO o string
 * @returns Fecha formateada
 */
export function formatearFecha(fechaStr: string | null | undefined): string {
  if (!fechaStr) {
    return "N/A";
  }
  
  try {
    const fecha = new Date(fechaStr);
    if (isNaN(fecha.getTime())) {
      return fechaStr;
    }
    return fecha.toLocaleString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return fechaStr;
  }
}

/**
 * Formatea solo la hora para mostrar en la UI
 * @param fechaStr Fecha en formato ISO o string
 * @returns Hora formateada
 */
export function formatearHora(fechaStr: string | null | undefined): string {
  if (!fechaStr) {
    return "N/A";
  }
  
  try {
    const fecha = new Date(fechaStr);
    if (isNaN(fecha.getTime())) {
      return fechaStr;
    }
    return fecha.toLocaleTimeString("es-CL", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return fechaStr;
  }
}