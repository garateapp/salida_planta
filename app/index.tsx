/**
 * Pantalla de inicio
 * Gárate Hermanos - Salida de Planta
 *
 * Muestra identidad corporativa, estado de conexión,
 * botón principal de escaneo, acceso al historial y
 * estadísticas de la sesión actual.
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNetInfo } from "@react-native-community/netinfo";
import { useRouter } from "expo-router";

import { historyRepository } from "@/repositories/historyRepository";
import { COLORS, THEME } from "@/constants";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.grisFondo,
  },
  header: {
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grisFondo,
    justifyContent: "center",
    alignItems: "center",
  },
  logoArea: {
    width: 80,
    height: 80,
    marginBottom: 8,
    backgroundColor: COLORS.verdePrincipal,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  logoTexto: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  nombreApp: {
    marginTop: 4,
  },
  tituloApp: {
    color: COLORS.negro,
    fontSize: THEME.tipografia.h1,
    fontWeight: "600",
    textAlign: "center",
  },
  tarjetaConexion: {
    padding: 12,
    borderRadius: 20,
    margin: 16,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  hStack: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconConexion: {
    marginRight: 6,
  },
  textoConexion: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  estadisticas: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
  },
  tarjetaEstadistica: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 10,
  },
  labelEstadistica: {
    color: "#666666",
    fontSize: 12,
    marginBottom: 4,
  },
  valorEstadistica: {
    color: COLORS.negro,
    fontSize: 20,
    fontWeight: "600",
  },
  areaPrincipal: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  btnEscaneo: {
    width: 280,
    height: 60,
    backgroundColor: COLORS.verdePrincipal,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    elevation: 4,
  },
  btnTexto: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.boton,
    fontWeight: "600",
  },
  btnHistorial: {
    width: 140,
    height: 40,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: COLORS.verdePrincipal,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  btnTextoSecundario: {
    color: COLORS.verdePrincipal,
    fontSize: 12,
    fontWeight: "600",
  },
  footer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.grisFondo,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  footerTexto: {
    color: "#666666",
    fontSize: 10,
    textAlign: "center",
  },
});

const IndexScreen: React.FC = () => {
  const { connectivity } = useNetInfo();
  const router = useRouter();

  const [estadoConexion, setEstadoConexion] = useState<"online" | "offline">(
    connectivity?.type === "online" ? "online" : "offline"
  );
  const [registrosSesion, setRegistrosSesion] = useState<number>(0);
  const [ultimoRegistro, setUltimoRegistro] = useState<{
    codigo_qr: string;
    fecha: string;
    hora: string;
    estado: string;
  } | null>(null);

  useEffect(() => {
    if (!connectivity) return;
    const unsub = connectivity.addEventListener(({ type }) => {
      setEstadoConexion(type === "online" ? "online" : "offline");
    });
    return () => unsub.remove();
  }, [connectivity]);

  // Cargar estadísticas de la sesión
  useEffect(() => {
    const cargarEstadisticas = async () => {
      try {
        const historial = await historyRepository.obtenerTodos();
        const exitosos = historial.filter((r) => r.estado === "success");
        setRegistrosSesion(exitosos.length);

        if (historial.length > 0) {
          const ultimo = historial[0];
          const fecha = new Date(ultimo.fecha_operacion);
          setUltimoRegistro({
            codigo_qr: ultimo.codigo_qr,
            fecha: fecha.toLocaleDateString("es-CL"),
            hora: fecha.toLocaleTimeString("es-CL"),
            estado: ultimo.estado,
          });
        }
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      }
    };

    cargarEstadisticas();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoArea}>
          <Text style={styles.logoTexto}>G</Text>
        </View>
        <View style={styles.nombreApp}>
          <Text style={styles.tituloApp}>Salida de Planta</Text>
        </View>
      </View>

      <View style={[
        styles.tarjetaConexion,
        {
          backgroundColor:
            estadoConexion === "online"
              ? COLORS.verdeSecundario
              : COLORS.error,
        },
      ]}>
        <View style={styles.hStack}>
          <View style={styles.iconConexion}>
            <Text>{estadoConexion === "online" ? "✓" : "✗"}</Text>
          </View>
          <Text style={styles.textoConexion}>
            {estadoConexion === "online" ? "Conexión activa" : "Sin conexión"}
          </Text>
        </View>
      </View>

      <View style={styles.estadisticas}>
        <View style={styles.tarjetaEstadistica}>
          <Text style={styles.labelEstadistica}>Registros sesión</Text>
          <Text style={styles.valorEstadistica}>{registrosSesion}</Text>
        </View>
        {ultimoRegistro && (
          <View style={styles.tarjetaEstadistica}>
            <Text style={styles.labelEstadistica}>Último registro</Text>
            <Text style={styles.valorEstadistica}>
              {ultimoRegistro.codigo_qr}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.areaPrincipal}>
        <TouchableWithoutFeedback onPress={() => router.push("/scanner")} activeOpacity={0.8}>
          <View style={styles.btnEscaneo}>
            <Text style={styles.btnTexto}>ESCANEAR QR</Text>
          </View>
        </TouchableWithoutFeedback>

        <TouchableWithoutFeedback onPress={() => router.push("/history")} activeOpacity={0.8}>
          <View style={styles.btnHistorial}>
            <Text style={styles.btnTextoSecundario}>Historial</Text>
          </View>
        </TouchableWithoutFeedback>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerTexto}>
          Gárate Hermanos - Sistema de Control
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default IndexScreen;
