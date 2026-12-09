/**
 * Servicio independiente para la API de Salida de Planta
 * Gárate Hermanos
 * 
 * Envía el código QR al endpoint Laravel e interpreta la respuesta JSON.
 * Configura Axios con timeout, headers y interceptores de error.
 */

import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import { EXPO_PUBLIC_API_BASE_URL, EXPO_PUBLIC_API_TIMEOUT } from "../constants/config";
import { SalidaPlantaApiResponse, ErrorCode } from "../types/api";
import { categorizarError, esExitoAPI } from "../utils/errorHandler";

// Configuración de Axios
const apiClient: AxiosInstance = axios.create({
  baseURL: EXPO_PUBLIC_API_BASE_URL,
  timeout: EXPO_PUBLIC_API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Interceptor de respuesta para tratamiento centralizado de errores
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Resultado de envío de salida de planta
 */
export interface EnvioResultado {
  éxito: boolean;
  respuesta: SalidaPlantaApiResponse | null;
  error: { codigo: string; mensaje: string; esErrorConexion: boolean } | null;
}

/**
 * Envía un código QR al endpoint de salida de planta
 * @param codigoQR El código leído de la tarjeta (ej: "GAR-001")
 * @returns La respuesta procesada de la API
 */
export async function enviarSalidaPlanta(codigoQR: string): Promise<EnvioResultado> {
  // Validaciones previas al envío
  if (!codigoQR || codigoQR.trim().length === 0) {
    return {
      éxito: false,
      respuesta: null,
      error: {
        codigo: ErrorCode.VALIDACION,
        mensaje: "El código QR no puede estar vacío",
        esErrorConexion: false,
      },
    };
  }

  const codigoLimpio = codigoQR.trim();

  try {
    const response: AxiosResponse<SalidaPlantaApiResponse> = await apiClient.post(
      "/salida-planta",
      { codigo_qr: codigoLimpio }
    );
    console.log("response.data", response.data);
    const datos = response.data;

    // Verificar si la respuesta tiene ok: true
    if (esExitoAPI(datos)) {
      return {
        éxito: true,
        respuesta: datos,
        error: null,
      };
    }

    // Respuesta con ok: false (errores conocidos de la API)
    const errorInfo = categorizarError(datos);

    return {
      éxito: false,
      respuesta: datos,
      error: errorInfo,
    };

  } catch (error: any) {
    // Manejo de errores de red, timeout, etc.
    const axiosError = error as AxiosError;

    // Si hay respuesta HTTP del servidor (404, 409, 422, 500, etc.)
    if (axiosError.response) {
      const status = axiosError.response.status;
      const datos = axiosError.response.data as SalidaPlantaApiResponse | undefined;

      // Si el servidor devolvió un cuerpo con ok: false, usarlo
      if (datos && !datos.ok) {
        const errorInfo = categorizarError(datos);
        return {
          éxito: false,
          respuesta: datos,
          error: errorInfo,
        };
      }

      // Manejo por código de estado HTTP sin cuerpo válido
      switch (status) {
        case 404:
          return {
            éxito: false,
            respuesta: null,
            error: {
              codigo: ErrorCode.TARJETA_NO_ENCONTRADA,
              mensaje: "No se encontró una tarjeta con el código QR indicado. Verifica el código e inténtalo nuevamente.",
              esErrorConexion: false,
            },
          };
        case 409:
          return {
            éxito: false,
            respuesta: null,
            error: {
              codigo: ErrorCode.MARCA_DEMASIADO_PRONTO,
              mensaje: "Esta tarjeta ya registró una salida de planta recientemente. Debes esperar al menos 6 horas entre marcas.",
              esErrorConexion: false,
            },
          };
        case 422:
          return {
            éxito: false,
            respuesta: null,
            error: {
              codigo: ErrorCode.VALIDACION,
              mensaje: "Error de validación en los datos enviados. Verifica el código QR e intenta nuevamente.",
              esErrorConexion: false,
            },
          };
        case 500:
        case 501:
        case 502:
        case 503:
        case 504:
        default:
          if (status >= 500 && status <= 599) {
            return {
              éxito: false,
              respuesta: null,
              error: {
                codigo: ErrorCode.SERVER_ERROR,
                mensaje: "No fue posible procesar la solicitud. Intenta nuevamente.",
                esErrorConexion: false,
              },
            };
          }
          return {
            éxito: false,
            respuesta: null,
            error: {
              codigo: ErrorCode.SERVER_ERROR,
              mensaje: `Error de comunicación (HTTP ${status}). Intenta nuevamente.`,
              esErrorConexion: false,
            },
          };
      }
    }

    // Errores de red sin respuesta del servidor
    if (axiosError.code === "ECONNABORTED") {
      // Timeout
      return {
        éxito: false,
        respuesta: null,
        error: {
          codigo: ErrorCode.TIMEOUT,
          mensaje: "La solicitud expiró. Verifica tu conexión a Internet e intenta nuevamente.",
          esErrorConexion: true,
        },
      };
    }

    if (
      axiosError.code === "ECONNREFUSED" ||
      axiosError.code === "ENOTFOUND" ||
      axiosError.code === "NETWORK_ERROR" ||
      axiosError.message?.includes("network")
    ) {
      // Sin conexión
      return {
        éxito: false,
        respuesta: null,
        error: {
          codigo: ErrorCode.CONEXION,
          mensaje: "No hay conexión a Internet. Verifica que estés conectado e intenta nuevamente.",
          esErrorConexion: true,
        },
      };
    }

    // Otro error de Axios
    return {
      éxito: false,
      respuesta: null,
      error: {
        codigo: ErrorCode.SERVER_ERROR,
        mensaje: "Error de comunicación con el servidor. Intenta nuevamente.",
        esErrorConexion: true,
      },
    };
  }
}

export default apiClient;
