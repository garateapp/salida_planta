/**
 * Manejador de errores para la aplicación Salida de Planta
 * Gárate Hermanos
 * 
 * Proporcesa respuestas HTTP y categoriza errores
 * para mostrar mensajes apropiados al usuario.
 */

import { SalidaPlantaApiResponse, ErrorCode } from "../types/api";
import { QR_VALIDATION_RESULT } from "./qrValidator";

// Mensajes mapeados por código de estado HTTP y error_code
const MENSAJES_ERROR: Record<string, string> = {
  // HTTP 404 - Tarjeta no encontrada
  [ErrorCode.TARJETA_NO_ENCONTRADA]: "No se encontró una tarjeta con el código QR indicado. Verifica el código e inténtalo nuevamente.",

  // HTTP 409 - Marca demasiado pronto
  [ErrorCode.MARCA_DEMASIADO_PRONTO]: "Esta tarjeta ya registró una salida de planta recientemente. Debes esperar al menos 6 horas entre marcas.",

  // HTTP 422 - Error de validación
  [ErrorCode.VALIDACION]: "Error de validación en los datos enviados.",

  // HTTP 500 - Error de servidor
  [ErrorCode.SERVER_ERROR]: "No fue posible procesar la solicitud. Intenta nuevamente.",

  // Errores de red/connnect
  CONEXION: "Error de conexión con el servidor",
  TIMEOUT: "La solicitud expiró. Intenta nuevamente.",
  SSL: "Error de seguridad al conectar con el servidor",
  DNS: "Error de resolución de dominio",
};

const MENSAJE_POR_DEFECTO = "Ocurrió un error inesperado. Intenta nuevamente.";

/**
 * Categoriza un error de respuesta HTTP y devuelve un mensaje de usuario
 */
export function categorizarError(
  respuesta?: SalidaPlantaApiResponse | null,
  error?: Error
): { codigo: string; mensaje: string; esErrorConexion: boolean } {
  // Si hay respuesta de la API
  if (respuesta && !respuesta.ok) {
    const errorCode = respuesta.error_code || "";
    const mensaje = MENSAJES_ERROR[errorCode] || MENSAJE_POR_DEFECTO;
    
    return {
      codigo: errorCode || ErrorCode.SERVER_ERROR,
      mensaje,
      esErrorConexion: false,
    };
  }

  // Si hay error de red (tipo Error)
  if (error) {
    const errorMsg = error.message.toLowerCase();
    
    if (errorMsg.includes("timeout") || errorMsg.includes("timeout")) {
      return {
        codigo: ErrorCode.TIMEOUT,
        mensaje: "La solicitud expiró. Verifica tu conexión a Internet e intenta nuevamente.",
        esErrorConexion: true,
      };
    }
    
    if (errorMsg.includes("network") || errorMsg.includes("connection")) {
      return {
        codigo: ErrorCode.CONEXION,
        mensaje: "No hay conexión a Internet. Verifica que estés conectado e intenta nuevamente.",
        esErrorConexion: true,
      };
    }
    
    if (errorMsg.includes("ssl") || errorMsg.includes("certificate")) {
      return {
        codigo: ErrorCode.SSL,
        mensaje: "Error de seguridad SSL. Verifica tu conexión e intenta nuevamente.",
        esErrorConexion: true,
      };
    }
    
    if (errorMsg.includes("dns") || errorMsg.includes("host")) {
      return {
        codigo: ErrorCode.DNS,
        mensaje: "Error de resolución de dominio. Verifica tu conexión e intenta nuevamente.",
        esErrorConexion: true,
      };
    }
    
    return {
      codigo: ErrorCode.SERVER_ERROR,
      mensaje: "Error de comunicación con el servidor. Intenta nuevamente.",
      esErrorConexion: true,
    };
  }

  // Sin respuesta y sin error conocido
  return {
    codigo: ErrorCode.SERVER_ERROR,
    mensaje: MENSAJE_POR_DEFECTO,
    esErrorConexion: false,
  };
}

/**
 * Verifica si la respuesta es exitosa (HTTP 201)
 */
export function esExitoAPI(respuesta?: SalidaPlantaApiResponse | null): boolean {
  if (!respuesta || !respuesta.ok) {
    return false;
  }
  return respuesta.ok === true;
}

/**
 * Verifica si la respuesta indica que la tarjeta no fue encontrada
 */
export function esTarjetaNoEncontrada(respuesta?: SalidaPlantaApiResponse | null): boolean {
  if (!respuesta || respuesta.ok) {
    return false;
  }
  return respuesta.error_code === ErrorCode.TARJETA_NO_ENCONTRADA;
}

/**
 * Verifica si la respuesta indica marca demasiado pronto
 */
export function esMarcaDemasiadoPronta(respuesta?: SalidaPlantaApiResponse | null): boolean {
  if (!respuesta || respuesta.ok) {
    return false;
  }
  return respuesta.error_code === ErrorCode.MARCA_DEMASIADO_PRONTO;
}