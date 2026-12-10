import React, { useEffect, useRef, useState } from "react";
import { useKeepAwake } from "expo-keep-awake";
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  Platform,
} from "react-native";
import { CameraView } from "expo-camera";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useQRScanner } from "@/hooks/useQRScanner";
import  ScanOverlay  from "@/components/ScanOverlay";
import { COLORS, THEME } from "@/constants";

const SCREEN_HEIGHT = Platform.OS === "web" ? window.innerHeight : undefined;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    flex: 1,
  },
  overlayContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  btnContainer: {
    position: "absolute",
    bottom: 60,
    width: "100%",
    alignItems: "center",
  },
  btnVolver: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  textoBtnVolver: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.body,
    fontWeight: "600",
  },
  btnReiniciar: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    backgroundColor: COLORS.verdePrincipal,
    borderRadius: 30,
    elevation: 4,
    marginTop: 12,
  },
  textoBtnReiniciar: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.body,
    fontWeight: "bold",
  },
});

const ScannerScreen: React.FC = () => {
  useKeepAwake();
  const router = useRouter();
  const cameraRef = useRef(null);
  const [tipoResultado, setTipoResultado] = useState<
    "success" | "rejected" | "error" | null
  >(null);
  const [mensajeResultado, setMensajeResultado] = useState<string>("");
  const [codigoResultado, setCodigoResultado] = useState<string | null>(null);

  const {
    estado,
    codigoQR,
    hayPermisoDeCamara,
    isLinternaEncendida,
    mensajeResultado: mensajeApi,
    solicitarPermiso,
    alternarLinterna,
    procesarQR,
    cancelarOperacion,
    estilosMarco,
    textoInstruccion,
  } = useQRScanner();

  // Solicitar permiso de cámara al montar
  useEffect(() => {
    solicitarPermiso();
  }, [solicitarPermiso]);

  // Cuando hay un QR detectado, procesarlo
  useEffect(() => {
    if (codigoQR && estado !== "processing" && estado !== "success" && estado !== "rejected" && estado !== "error") {
      procesarQR(codigoQR);
    }
  }, [codigoQR, estado, procesarQR]);

  // Navegar a pantalla de resultado según el estado (con el mensaje real de la API)
  useEffect(() => {
    if (estado === "success" && codigoQR) {
      setTipoResultado("success");
      setMensajeResultado("Salida de planta registrada correctamente.");
      setCodigoResultado(codigoQR);
      router.push("/scanner/resultado?tipo=success");
    } else if (estado === "rejected" && codigoQR) {
      setTipoResultado("rejected");
      setMensajeResultado(mensajeApi || "Revisa el código e inténtalo nuevamente.");
      setCodigoResultado(codigoQR);
      router.push({
        pathname: "/scanner/resultado",
        params: { tipo: "rejected", mensaje: mensajeApi || "" },
      });
    } else if (estado === "error" && codigoQR) {
      setTipoResultado("error");
      setMensajeResultado(mensajeApi || "Error de conexión. Intenta nuevamente.");
      setCodigoResultado(codigoQR);
      router.push({
        pathname: "/scanner/resultado",
        params: { tipo: "error", mensaje: mensajeApi || "" },
      });
    }
  }, [estado, codigoQR, mensajeApi, router]);

  if (!hayPermisoDeCamara) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.overlayContainer}>
          <Text style={{ color: "#FFFFFF", fontSize: THEME.tipografia.h3, textAlign: "center", padding: 20 }}>
            Solicitando acceso a la cámara...
          </Text>
          <TouchableWithoutFeedback onPress={solicitarPermiso}>
            <View style={styles.btnReiniciar}>
              <Text style={styles.textoBtnReiniciar}>Intentar nuevamente</Text>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        style={styles.camera}
        ref={cameraRef}
        facing="front"
        onBarcodeScanned={(scanningResult) => {
          procesarQR(scanningResult.data);
        }}
      />

      <View style={styles.overlayContainer}>
        <ScanOverlay
          textoInstruccion={textoInstruccion}
          estiloMarco={estilosMarco}
          onToggleLinterna={alternarLinterna}
          isLinternaEncendida={isLinternaEncendida}
          mostrarProcesando={estado === "processing"}
          textoProcesando="Procesando salida de planta..."
          mensajeResultado={mensajeApi}
          onVolver={() => {
            cancelarOperacion();
            router.push("/");
          }}
        />
      </View>

      {/* Botón volver al inicio */}
      <View style={styles.btnContainer}>
        <TouchableWithoutFeedback onPress={() => {
          cancelarOperacion();
          router.push("/");
        }}>
          <View style={styles.btnVolver}>
            <Text style={styles.textoBtnVolver}>Volver al inicio</Text>
          </View>
        </TouchableWithoutFeedback>
      </View>
      </SafeAreaView>
  );
};

export default ScannerScreen;