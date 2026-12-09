/**
 * Pantalla de detalle de historial
 * Gárate Hermanos - Salida de Planta
 *
 * Muestra el detalle completo de un registro del historial.
 */

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";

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
  },
  contenido: {
    padding: 20,
  },
  tarjeta: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.borderRadius.grande,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  grupoDato: {
    marginBottom: 16,
  },
  label: {
    fontSize: THEME.tipografia.caption,
    color: "#888888",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  valor: {
    fontSize: THEME.tipografia.h3,
    fontWeight: "600",
    color: COLORS.negro,
  },
  valorEstado: {
    fontSize: THEME.tipografia.body,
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
  btnContainer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.grisFondo,
  },
  btnVolver: {
    paddingVertical: 14,
    backgroundColor: COLORS.verdePrincipal,
    borderRadius: 30,
    alignItems: "center",
    elevation: 3,
  },
  textoBtnVolver: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.body,
    fontWeight: "bold",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  textoLoading: {
    fontSize: THEME.tipografia.body,
    color: "#666666",
  },
});

const ESTADO_LABEL: Record<string, string> = {
  success: "Éxitoso",
  rejected: "Rechazado",
  error: "Error",
  unknown: "Desconocido",
};

const HistoryDetailScreen: React.FC = () => {
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const [registro, setRegistro] = useState<RegistroHistorial | null>(null);
  const [cargando, setCargando] = useState(true);

  const id = (searchParams.id as string) || "";

  useEffect(() => {
    const cargarRegistro = async () => {
      try {
        setCargando(true);
        const historial = await historyRepository.obtenerTodos();
        const encontrado = historial.find((r) => r.id === id);
        setRegistro(encontrado || null);
      } catch (error) {
        console.error("Error cargando registro:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarRegistro();
  }, [id]);

  if (cargando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.textoLoading}>Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!registro) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Registro no encontrado</Text>
        </View>
        <View style={styles.btnContainer}>
          <TouchableWithoutFeedback onPress={() => router.push("/history")}>
            <View style={styles.btnVolver}>
              <Text style={styles.textoBtnVolver}>Volver al historial</Text>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </SafeAreaView>
    );
  }

  const colorEstado =
    ESTADO_LABEL[registro.estado] === "Éxitoso"
      ? COLORS.verdePrincipal
      : COLORS.error;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Detalle del Registro</Text>
      </View>

      <View style={styles.contenido}>
        <View style={styles.tarjeta}>
          <View style={styles.grupoDato}>
            <Text style={styles.label}>Código QR</Text>
            <Text style={styles.valor}>{registro.codigo_qr}</Text>
          </View>

          <View style={styles.grupoDato}>
            <Text style={styles.label}>Estado</Text>
            <Text style={[styles.valorEstado, { color: colorEstado }]}>
              {ESTADO_LABEL[registro.estado] || registro.estado}
            </Text>
          </View>

          <View style={styles.grupoDato}>
            <Text style={styles.label}>Fecha y hora</Text>
            <Text style={styles.valor}>{registro.fecha_operacion}</Text>
          </View>

          <View style={styles.grupoDato}>
            <Text style={styles.label}>Código HTTP</Text>
            <Text style={styles.valor}>
              {registro.http_status !== null
                ? String(registro.http_status)
                : "N/A"}
            </Text>
          </View>

          {registro.api_record_id && (
            <View style={styles.grupoDato}>
              <Text style={styles.label}>ID en servidor</Text>
              <Text style={styles.valor}>
                {String(registro.api_record_id)}
              </Text>
            </View>
          )}

          {registro.marcado_en && (
            <View style={styles.grupoDato}>
              <Text style={styles.label}>Marcado en</Text>
              <Text style={styles.valor}>{registro.marcado_en}</Text>
            </View>
          )}

          {registro.proxima_marca_permitida && (
            <View style={styles.grupoDato}>
              <Text style={styles.label}>Próxima marca permitida</Text>
              <Text style={styles.valor}>
                {registro.proxima_marca_permitida}
              </Text>
            </View>
          )}

          {registro.ultima_salida && (
            <View style={styles.grupoDato}>
              <Text style={styles.label}>Última salida</Text>
              <Text style={styles.valor}>{registro.ultima_salida}</Text>
            </View>
          )}

          <View style={styles.grupoDato}>
            <Text style={styles.label}>Mensaje</Text>
            <Text style={styles.valor}>{registro.mensaje}</Text>
          </View>
        </View>
      </View>

      <View style={styles.btnContainer}>
        <TouchableWithoutFeedback onPress={() => router.push("/history")}>
          <View style={styles.btnVolver}>
            <Text style={styles.textoBtnVolver}>Volver al historial</Text>
          </View>
        </TouchableWithoutFeedback>
      </View>
    </SafeAreaView>
  );
};

export default HistoryDetailScreen;
