/**
 * Tipos para las respuestas de la API de Salida de Planta
 */

export interface SalidaPlantaResponse {
  ok: true;
  message: string;
  data: {
    id: number;
    codigo_qr: string;
    marcado_en: string;
  };
}

export interface SalidaPlantaErrorResponse {
  ok: false;
  message: string;
  error_code?: string;
  ultima_salida?: string;
  proxima_marca_permitida?: string;
  errors?: Record<string, string[]>;
}

// Tipo unión para cualquier respuesta de la API
export type SalidaPlantaApiResponse =
  | SalidaPlantaResponse
  | SalidaPlantaErrorResponse;

// Errores conocidos de la API
export enum ErrorCode {
  TARJETA_NO_ENCONTRADA = "TARJETA_NO_ENCONTRADA",
  MARCA_DEMASIADO_PRONTO = "MARCA_DEMASIADO_PRONTO",
  VALIDACION = "VALIDACION",
  SERVER_ERROR = "SERVER_ERROR",
  TIMEOUT = "TIMEOUT",
  CONEXION = "CONEXION",
  SSL = "SSL",
  DNS = "DNS",
}

// Tipo para el historial local
export interface RegistroHistorial {
  id: string; // identificador local
  codigo_qr: string;
  estado: "success" | "rejected" | "error" | "unknown";
  mensaje: string;
  http_status: number | null;
  api_record_id: number | null;
  marcado_en: string | null;
  fecha_operacion: string; // ISO local
  proxima_marca_permitida: string | null;
  ultima_salida: string | null;
}