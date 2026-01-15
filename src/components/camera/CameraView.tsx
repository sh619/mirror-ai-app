import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { CameraProps } from '../../types';
import { Colors } from '../../styles/colors';

const { width, height } = Dimensions.get('window');

const CameraView: React.FC<CameraProps> = ({
  onImageCaptured,
  overlayType = 'none',
}) => {
  const camera = useRef<Camera>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const devices = useCameraDevices();
  const device = devices.front;

  useEffect(() => {
    // Request camera permission
    const requestPermission = async () => {
      const permission = await Camera.requestCameraPermission();
      setHasPermission(permission === 'authorized');
    };

    requestPermission();
  }, []);

  const capturePhoto = async () => {
    if (camera.current) {
      try {
        const photo = await camera.current.takePhoto({
          quality: 80,
          skipMetadata: true,
        });
        onImageCaptured(photo.path);
      } catch (error) {
        console.error('Failed to capture photo:', error);
      }
    }
  };

  const renderOverlay = () => {
    switch (overlayType) {
      case 'face-guide':
        return (
          <View style={styles.faceGuideOverlay}>
            <View style={styles.faceGuideCircle} />
          </View>
        );
      case 'tool-detection':
        return (
          <View style={styles.toolDetectionOverlay}>
            <View style={styles.toolDetectionFrame} />
          </View>
        );
      default:
        return null;
    }
  };

  if (!hasPermission) {
    return (
      <View style={[styles.container, styles.permissionContainer]}>
        {/* Permission request UI would go here */}
      </View>
    );
  }

  if (!device) {
    return (
      <View style={[styles.container, styles.permissionContainer]}>
        {/* No camera device UI would go here */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        style={styles.camera}
        device={device}
        isActive={isActive}
        photo={true}
      />

      {renderOverlay()}

      {/* Capture Button */}
      <View style={styles.captureButtonContainer}>
        <View style={styles.captureButton}>
          <View style={styles.captureButtonInner} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.absoluteBlack,
  },
  permissionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    flex: 1,
  },
  faceGuideOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  faceGuideCircle: {
    width: 280,
    height: 350,
    borderRadius: 140,
    borderWidth: 2,
    borderColor: Colors.holographicSilver,
    opacity: 0.6,
  },
  toolDetectionOverlay: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    bottom: 20,
    pointerEvents: 'none',
  },
  toolDetectionFrame: {
    flex: 1,
    borderWidth: 2,
    borderColor: Colors.holographicSilver,
    borderStyle: 'dashed',
    borderRadius: 16,
    opacity: 0.4,
  },
  captureButtonContainer: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.glassWhite,
    borderWidth: 3,
    borderColor: Colors.holographicSilver,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryText,
  },
});

export default CameraView;