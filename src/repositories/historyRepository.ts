/**
 * Repositorio para el historial local usando AsyncStorage
 * Gárate Hermanos - Salida de Planta
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { EXPO_PUBLIC_MAX_HISTORY_RECORDS } from "../constants/config";
import { RegistroHistorial } from "../types/api";

const HISTORY_KEY = "@salida-planta:historial";

// Versionado del formato de almacenamiento para futuras compatibilidades
const STORAGE_VERSION = "@salida-planta:storageVersion:1";

export const historyRepository = {
  /**
   * Obtener todos los registros del historial
   */
  async obtenerTodos(): Promise<RegistroHistorial[]> {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      if (!raw) {
        return [];
      }
      const historial = JSON.parse(raw) as RegistroHistorial[];
      return historial;
    } catch (error) {
      console.error("Error al obtener historial:", error);
      return [];
    }
  },

  /**
   * Guardar un nuevo registro en el historial
   */
  async guardar(registro: Omit<RegistroHistorial, "fecha_operacion">): Promise<void> {
    try {
      const historialActual = await this.obtenerTodos();

      // Agregar fecha de operación actual
      const ahora = new Date();
      const fechaISO = ahora.toISOString();
      const fechaLocal = ahora.toLocaleString("es-CL");

      const nuevoRegistro: RegistroHistorial = {
        ...registro,
        fecha_operacion: fechaLocal,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };

      // Añadir al inicio del array
      const nuevoHistorial = [nuevoRegistro, ...historialActual];

      // Aplicar límite de registros
      const historialLimitado = this.aplicarLimite(nuevoHistorial);

      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(historialLimitado));
    } catch (error) {
      console.error("Error al guardar historial:", error);
      throw error;
    }
  },

  /**
   * Aplicar límite de registros, eliminando los más antiguos si se excede el máximo
   */
  aplicarLimite(historial: RegistroHistorial[]): RegistroHistorial[] {
    if (historial.length <= EXPO_PUBLIC_MAX_HISTORY_RECORDS) {
      return historial;
    }

    // Mantener solo los más recientes
    return historial.slice(0, EXPO_PUBLIC_MAX_HISTORY_RECORDS);
  },

  /**
   * Filtrar historial por código QR
   */
  async filtrarPorCodigoQR(codigoQR: string): Promise<RegistroHistorial[]> {
    const historial = await this.obtenerTodos();
    return historial.filter((registro) => registro.codigo_qr === codigoQR);
  },

  /**
   * Filtrar historial por estado
   */
  async filtrarPorEstado(estado: "success" | "rejected" | "error" | "unknown"): Promise<RegistroHistorial[]> {
    const historial = await this.obtenerTodos();
    return historial.filter((registro) => registro.estado === estado);
  },

  /**
   * Limpiar todo el historial con confirmación
   */
  async limpiarTodo(): Promise<void> {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.error("Error al limpiar historial:", error);
      throw error;
    }
  },

  /**
   * Obtener el último registro
   */
  async obtenerUltimo(): Promise<RegistroHistorial | null> {
    const historial = await this.obtenerTodos();
    return historial.length > 0 ? historial[0] : null;
  },

  /**
   * Obtener contador de registros por estado
   */
  async obtenerContadorPorEstado(): Promise<{
    success: number;
    rejected: number;
    error: number;
    unknown: number;
  }> {
    const historial = await this.obtenerTodos();
    const contador = {
      success: 0,
      rejected: 0,
      error: 0,
      unknown: 0,
    };

    historial.forEach((registro) => {
      const estado = registro.estado as keyof typeof contador;
      if (contador[estado] !== undefined) {
        contador[estado]++;
      } else {
        contador.unknown++;
      }
    });

    return contador;
  },
};