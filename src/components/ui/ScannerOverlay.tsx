import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  interpolate,
} from 'react-native-reanimated';
import { Colors } from '../../styles/colors';

interface ScannerOverlayProps {
  isAnalyzing?: boolean;
}

const ScannerOverlay: React.FC<ScannerOverlayProps> = ({ isAnalyzing = false }) => {
  const scannerProgress = useSharedValue(0);
  const pulseAnimation = useSharedValue(0);

  useEffect(() => {
    if (isAnalyzing) {
      // Scanner line animation
      scannerProgress.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000 }),
          withTiming(0, { duration: 100 })
        ),
        -1
      );

      // Pulse animation for tracking points
      pulseAnimation.value = withRepeat(
        withTiming(1, { duration: 1000 }),
        -1,
        true
      );
    }
  }, [isAnalyzing]);

  const scannerLineStyle = useAnimatedStyle(() => {
    const translateY = interpolate(scannerProgress.value, [0, 1], [-20, 300]);
    return {
      transform: [{ translateY }],
      opacity: scannerProgress.value > 0 ? 0.8 : 0,
    };
  });

  const pulseStyle = useAnimatedStyle(() => {
    const scale = interpolate(pulseAnimation.value, [0, 1], [1, 1.3]);
    return {
      transform: [{ scale }],
    };
  });

  return (
    <View style={styles.container}>
      {/* Face Mesh Effect */}
      <View style={styles.meshOverlay} />

      {/* Scanner Lines */}
      <Animated.View style={[styles.scannerLine, styles.primaryLine, scannerLineStyle]} />
      <View style={[styles.scannerLine, styles.secondaryLine]} />

      {/* Viewfinder Corners */}
      <View style={styles.cornerContainer}>
        <View style={[styles.corner, styles.topLeft]} />
        <View style={[styles.corner, styles.topRight]} />
        <View style={[styles.corner, styles.bottomLeft]} />
        <View style={[styles.corner, styles.bottomRight]} />
      </View>

      {/* Live Tracking Points */}
      <Animated.View style={[styles.trackingPoint, styles.leftEye, pulseStyle]} />
      <Animated.View style={[styles.trackingPoint, styles.rightEye, pulseStyle]} />
      <View style={[styles.trackingPoint, styles.nose]} />

      {/* Status Indicator */}
      <View style={styles.statusContainer}>
        <View style={styles.statusBadge}>
          <Animated.View style={[styles.statusDot, pulseStyle]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  meshOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    // Create a subtle vignette effect
    borderRadius: 12,
  },
  scannerLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  primaryLine: {
    top: '25%',
    backgroundColor: Colors.scannerLine,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  secondaryLine: {
    top: '33%',
    left: '25%',
    right: '25%',
    backgroundColor: Colors.scannerLine,
    opacity: 0.3,
  },
  cornerContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    bottom: 16,
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 8,
  },
  trackingPoint: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  leftEye: {
    top: '40%',
    left: '35%',
  },
  rightEye: {
    top: '40%',
    right: '35%',
  },
  nose: {
    bottom: '35%',
    left: '50%',
    marginLeft: -3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    shadowOpacity: 0,
  },
  statusContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderColor: 'rgba(236, 19, 128, 0.2)',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },
});

export default ScannerOverlay;