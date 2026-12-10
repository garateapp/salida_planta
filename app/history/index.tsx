/**
 * Pantalla de historial
 * Gárate Hermanos - Salida de Planta
 *
 * Muestra lista de registros locales con filtros,
 * orden cronológico descendente y opción para limpiar.
 */

import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableWithoutFeedback,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { historyRepository } from "@/repositories/historyRepository";
import { RegistroHistorial } from "@/types/api";
import { COLORS, THEME } from "@/constants";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F2",
  },
  header: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grisFondo,
  },
  titulo: {
    fontSize: THEME.tipografia.h2,
    fontWeight: "bold",
    color: COLORS.negro,
    marginBottom: 12,
  },
  subtitulo: {
    fontSize: THEME.tipografia.caption,
    color: "#666666",
  },
  filtros: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    gap: 8,
  },
  chipFiltro: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.grisFondo,
  },
  chipFiltroActivo: {
    backgroundColor: COLORS.verdePrincipal,
    borderColor: COLORS.verdePrincipal,
  },
  textoChip: {
    fontSize: THEME.tipografia.caption,
    color: "#666666",
    fontWeight: "500",
  },
  textoChipActivo: {
    color: "#FFFFFF",
  },
  lista: {
    flex: 1,
    marginHorizontal: 16,
  },
  item: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.borderRadius.medio,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.grisFondo,
  },
  itemEstadoSuccess: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.verdePrincipal,
  },
  itemEstadoRejected: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  itemEstadoError: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  itemCodigo: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.negro,
  },
  itemEstado: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  estadoSuccess: {
    color: COLORS.verdePrincipal,
  },
  estadoRejected: {
    color: COLORS.error,
  },
  estadoError: {
    color: COLORS.error,
  },
  itemDetalle: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  itemDetalleLabel: {
    fontSize: 12,
    color: "#888888",
  },
  itemDetalleValor: {
    fontSize: 14,
    color: COLORS.negro,
  },
  itemMensaje: {
    fontSize: 13,
    color: "#333333",
    marginTop: 4,
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitulo: {
    fontSize: THEME.tipografia.h2,
    fontWeight: "bold",
    color: COLORS.negro,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitulo: {
    fontSize: THEME.tipografia.body,
    color: "#666666",
    textAlign: "center",
  },
  btnLimpiarContainer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.grisFondo,
  },
  btnLimpiar: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 30,
  },
  textoBtnLimpiar: {
    color: COLORS.error,
    fontSize: THEME.tipografia.body,
    fontWeight: "600",
    marginLeft: 6,
  },
});

type FiltroEstado = "todos" | "success" | "rejected" | "error";

const ESTADO_LABEL: Record<string, string> = {
  success: "Éxitoso",
  rejected: "Rechazado",
  error: "Error",
  unknown: "Desconocido",
};

const ESTADO_COLOR: Record<string, string> = {
  success: COLORS.verdePrincipal,
  rejected: COLORS.error,
  error: COLORS.error,
  unknown: "#888888",
};

const HistoryScreen: React.FC = () => {
  const router = useRouter();
  const [historial, setHistorial] = useState<RegistroHistorial[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todos");
  const [filtroQR, setFiltroQR] = useState<string>("");
  const [cargando, setCargando] = useState(true);

  const cargarHistorial = useCallback(async () => {
    try {
      setCargando(true);
      const datos = await historyRepository.obtenerTodos();

      let filtrado = [...datos].reverse(); // cronológico descendente

      if (filtroEstado !== "todos") {
        filtrado = filtrado.filter((r) => r.estado === filtroEstado);
      }

      if (filtroQR.trim()) {
        filtrado = filtrado.filter((r) =>
          r.codigo_qr.toLowerCase().includes(filtroQR.toLowerCase())
        );
      }

      setHistorial(filtrado);
    } catch (error) {
      console.error("Error cargando historial:", error);
    } finally {
      setCargando(false);
    }
  }, [filtroEstado, filtroQR]);

  useEffect(() => {
    cargarHistorial();
  }, [cargarHistorial]);

  const renderItem = ({ item }: { item: RegistroHistorial }) => {
    const colorEstado = ESTADO_COLOR[item.estado] || "#888888";
    const labelEstado = ESTADO_LABEL[item.estado] || item.estado;

    return (
      <TouchableWithoutFeedback>
        <View
          style={[
            styles.item,
            item.estado === "success" ? styles.itemEstadoSuccess : item.estado === "rejected" ? styles.itemEstadoRejected : styles.itemEstadoError,
          ]}
        >
          <View style={styles.itemHeader}>
            <Text style={styles.itemCodigo}>{item.codigo_qr}</Text>
            <Text style={[styles.itemEstado, { color: colorEstado }]}>
              {labelEstado}
            </Text>
          </View>
          <View style={styles.itemDetalle}>
            <Text style={styles.itemDetalleLabel}>Fecha</Text>
            <Text style={styles.itemDetalleValor}>{item.fecha_operacion}</Text>
          </View>
          <View style={styles.itemDetalle}>
            <Text style={styles.itemDetalleLabel}>HTTP</Text>
            <Text style={styles.itemDetalleValor}>
              {item.http_status !== null ? String(item.http_status) : "N/A"}
            </Text>
          </View>
          {item.api_record_id && (
            <View style={styles.itemDetalle}>
              <Text style={styles.itemDetalleLabel}>ID servidor</Text>
              <Text style={styles.itemDetalleValor}>
                {String(item.api_record_id)}
              </Text>
            </View>
          )}
          <Text style={styles.itemMensaje}>{item.mensaje}</Text>
        </View>
      </TouchableWithoutFeedback>
    );
  };

  const keyExtractor = (item: RegistroHistorial) => item.id;

  const limpiarHistorial = async () => {
    const confirmado = await Alert.alert(
      "Limpiar historial",
      "¿Estás seguro de que quieres eliminar todos los registros locales?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar todo",
          style: "destructive",
          onPress: async () => {
            try {
              await historyRepository.limpiarTodo();
              setHistorial([]);
            } catch (error) {
              console.error("Error limpiando historial:", error);
              Alert.alert("Error", "No se pudo limpiar el historial.");
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Historial de Salidas</Text>
        <Text style={styles.subtitulo}>
          Registros locales de la aplicación
        </Text>
      </View>

      <View style={styles.filtros}>
        <TouchableWithoutFeedback onPress={() => setFiltroEstado("todos")}>
          <View style={[
            styles.chipFiltro,
            filtroEstado === "todos" && styles.chipFiltroActivo,
          ]}>
            <Text style={[styles.textoChip, filtroEstado === "todos" && styles.textoChipActivo]}>
              Todos
            </Text>
          </View>
        </TouchableWithoutFeedback>
        <TouchableWithoutFeedback onPress={() => setFiltroEstado("success")}>
          <View style={[
            styles.chipFiltro,
            filtroEstado === "success" && styles.chipFiltroActivo,
          ]}>
            <Text style={[styles.textoChip, filtroEstado === "success" && styles.textoChipActivo]}>
              Éxitosos
            </Text>
          </View>
        </TouchableWithoutFeedback>
        <TouchableWithoutFeedback onPress={() => setFiltroEstado("rejected")}>
          <View style={[
            styles.chipFiltro,
            filtroEstado === "rejected" && styles.chipFiltroActivo,
          ]}>
            <Text style={[styles.textoChip, filtroEstado === "rejected" && styles.textoChipActivo]}>
              Rechazados
            </Text>
          </View>
        </TouchableWithoutFeedback>
        <TouchableWithoutFeedback onPress={() => setFiltroEstado("error")}>
          <View style={[
            styles.chipFiltro,
            filtroEstado === "error" && styles.chipFiltroActivo,
          ]}>
            <Text style={[styles.textoChip, filtroEstado === "error" && styles.textoChipActivo]}>
              Errores
            </Text>
          </View>
        </TouchableWithoutFeedback>
      </View>

      {cargando ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>⏳</Text>
          <Text style={styles.emptyTitulo}>Cargando...</Text>
        </View>
      ) : historial.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyTitulo}>Sin registros</Text>
          <Text style={styles.emptySubtitulo}>
            Escanea una tarjeta para comenzar a generar historial.
          </Text>
        </View>
      ) : (
        <FlatList
          data={historial}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      <View style={styles.btnLimpiarContainer}>
        <TouchableWithoutFeedback onPress={limpiarHistorial}>
          <View style={styles.btnLimpiar}>
            <Text style={styles.textoBtnLimpiar}>🗑️ Limpiar historial</Text>
          </View>
        </TouchableWithoutFeedback>
      </View>
    </SafeAreaView>
  );
};

export default HistoryScreen;
