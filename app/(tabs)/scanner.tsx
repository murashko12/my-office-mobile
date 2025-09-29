import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Alert, Dimensions, Platform, View } from 'react-native';
import { CameraView, Camera, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const { width, height } = Dimensions.get('window');

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const cameraRef = useRef<CameraView>(null);

  // Запрос разрешения на использование камеры
  useEffect(() => {
    if (permission && !permission.granted && !permission.canAskAgain) {
      // Если разрешение окончательно отказано
      console.log('Camera permission permanently denied');
    }
  }, [permission]);

  // Обработчик фокуса на экране
  useFocusEffect(
    React.useCallback(() => {
      console.log('Scanner screen focused');
      setIsActive(true);
      setScanned(false);

      return () => {
        console.log('Scanner screen unfocused');
        setIsActive(false);
      };
    }, [])
  );

  // Функция для проверки Expo QR-кода
  const isExpoQRCode = (data: string): boolean => {
    const expoPatterns = [
      /^exp:\/\//,
      /^exps:\/\//,
      /172\.20\.10\.\d+/,
      /8081/,
      /192\.168\.\d+\.\d+/,
      /localhost/
    ];
    
    return expoPatterns.some(pattern => pattern.test(data));
  };

  // Обработка сканирования QR-кода
  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (!scanned && isActive) {
      console.log('Scanned data:', data);
      
      // Игнорируем Expo QR-коды
      if (isExpoQRCode(data)) {
        console.log('Ignoring Expo QR code:', data);
        return;
      }

      setScanned(true);
      Alert.alert(
        'QR Code Scanned! 🎉',
        `Data: ${data}\n\nType: ${type}`,
        [
          {
            text: 'Scan Again',
            style: 'default',
            onPress: () => {
              setScanned(false);
            },
          },
          {
            text: 'OK',
            style: 'cancel',
          }
        ],
        { cancelable: false }
      );
    }
  };

  // Если разрешения еще загружаются
  if (!permission) {
    return (
      <ParallaxScrollView headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}>
        <ThemedView style={styles.container}>
          <ThemedText>Loading camera permissions...</ThemedText>
        </ThemedView>
      </ParallaxScrollView>
    );
  }

  // Если нет разрешения
  if (!permission.granted) {
    return (
      <ParallaxScrollView headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}>
        <ThemedView style={styles.container}>
          <ThemedView style={styles.permissionContainer}>
            <ThemedText style={styles.title}>Camera Permission Required</ThemedText>
            <ThemedText style={styles.instruction}>
              This app needs camera access to scan QR codes. 
              Please grant camera permissions in your device settings.
            </ThemedText>
            {permission.canAskAgain && (
              <ThemedView style={styles.buttonContainer}>
                <ThemedView style={styles.button}>
                  <ThemedText 
                    style={styles.buttonText}
                    onPress={requestPermission}
                  >
                    Grant Permission
                  </ThemedText>
                </ThemedView>
              </ThemedView>
            )}
            {!permission.canAskAgain && (
              <ThemedText style={styles.errorText}>
                Permission permanently denied. Please enable camera access in device settings.
              </ThemedText>
            )}
          </ThemedView>
        </ThemedView>
      </ParallaxScrollView>
    );
  }

  return (
    <ParallaxScrollView headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">QR Scanner</ThemedText>
        </ThemedView>
        
        <ThemedText style={styles.instruction}>
          Point your camera at a QR code to scan it
        </ThemedText>

        <ThemedText style={styles.note}>
          Development QR codes are automatically ignored
        </ThemedText>

        <ThemedView style={styles.cameraWrapper}>
          {isActive && (
            <ThemedView style={styles.cameraContainer}>
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="back"
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                  barcodeTypes: ['qr', 'pdf417', 'ean13', 'upc_e'],
                }}
                enableTorch={false}
              />
              <View style={styles.overlay}>
                <View style={styles.scanFrame} />
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
              </View>
            </ThemedView>
          )}

          {!isActive && (
            <ThemedView style={styles.cameraPlaceholder}>
              <ThemedText>Camera inactive</ThemedText>
            </ThemedView>
          )}
        </ThemedView>

        {scanned && (
          <ThemedView style={styles.scanResult}>
            <ThemedText>Scanning paused. Tap "Scan Again" to continue.</ThemedText>
          </ThemedView>
        )}

        <ThemedView style={styles.tips}>
          <ThemedText style={styles.tipsTitle}>Tips for better scanning:</ThemedText>
          <ThemedText>• Ensure good lighting conditions</ThemedText>
          <ThemedText>• Hold device steady</ThemedText>
          <ThemedText>• Position QR code within the frame</ThemedText>
          <ThemedText>• Keep appropriate distance</ThemedText>
        </ThemedView>

        <ThemedView style={styles.debugInfo}>
          <ThemedText style={styles.debugText}>
            Camera Status: {isActive ? 'Active' : 'Inactive'} | 
            Permission: {permission.granted ? 'Granted' : 'Denied'} | 
            Scanned: {scanned ? 'Yes' : 'No'}
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 16,
  },
  titleContainer: {
    marginBottom: 16,
    alignItems: 'center',
  },
  instruction: {
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 16,
    lineHeight: 22,
  },
  note: {
    textAlign: 'center',
    marginBottom: 24,
    fontSize: 14,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  cameraWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  cameraContainer: {
    width: width - 32,
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  cameraPlaceholder: {
    width: width - 32,
    height: 300,
    borderRadius: 16,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  scanFrame: {
    width: 200,
    height: 200,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'transparent',
    borderRadius: 12,
  },
  corner: {
    position: 'absolute',
    width: 25,
    height: 25,
    borderColor: '#00FF00',
  },
  cornerTL: {
    top: '50%',
    left: '50%',
    marginTop: -100,
    marginLeft: -100,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTR: {
    top: '50%',
    left: '50%',
    marginTop: -100,
    marginLeft: 75,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  cornerBL: {
    top: '50%',
    left: '50%',
    marginTop: 75,
    marginLeft: -100,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  cornerBR: {
    top: '50%',
    left: '50%',
    marginTop: 75,
    marginLeft: 75,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  scanResult: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginBottom: 20,
    alignItems: 'center',
  },
  permissionContainer: {
    alignItems: 'center',
    padding: 20,
  },
  buttonContainer: {
    marginTop: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
  },
  tips: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginBottom: 16,
  },
  tipsTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    fontSize: 16,
  },
  debugInfo: {
    width: '100%',
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 4,
  },
  debugText: {
    fontSize: 10,
    opacity: 0.7,
    textAlign: 'center',
  },
});