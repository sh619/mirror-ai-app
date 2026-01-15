import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';

import GlassCard from '../components/ui/GlassCard';
import GlassButton from '../components/ui/GlassButton';
import CameraView from '../components/camera/CameraView';
import { Colors } from '../styles/colors';
import { Typography } from '../styles/typography';

interface FaceCaptureScreenProps {
  onImageCaptured: (imageUri: string) => void;
  onNext: () => void;
}

const FaceCaptureScreen: React.FC<FaceCaptureScreenProps> = ({
  onImageCaptured,
  onNext,
}) => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const cardOpacity = useSharedValue(1);
  const cardScale = useSharedValue(1);

  const handleImageCapture = async (imageUri: string) => {
    setCapturedImage(imageUri);
    setIsAnalyzing(true);

    // Animate card
    cardScale.value = withSpring(1.05);

    // Simulate analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      cardScale.value = withSpring(1);
      onImageCaptured(imageUri);
    }, 3000);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setIsAnalyzing(false);
  };

  const animatedCardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  const renderInstructionCard = () => (
    <Animated.View style={[styles.instructionContainer, animatedCardStyle]}>
      <GlassCard style={styles.instructionCard} blur="heavy">
        <Text style={[Typography.styles.subtitle, styles.instructionTitle]}>
          {capturedImage ? 'Perfect!' : 'Position Your Face'}
        </Text>
        <Text style={[Typography.styles.caption, styles.instructionText]}>
          {isAnalyzing
            ? 'Analyzing your facial features...'
            : capturedImage
            ? 'Analysis complete. Ready to continue.'
            : 'Align your face with the guide circle for accurate analysis'
          }
        </Text>

        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <Text style={[Typography.styles.small, styles.stepText]}>
            Step 1 of 2
          </Text>
        </View>
      </GlassCard>
    </Animated.View>
  );

  const renderAnalysisProgress = () => {
    if (!isAnalyzing) return null;

    return (
      <View style={styles.analysisContainer}>
        <GlassCard style={styles.analysisCard} glow={true}>
          <View style={styles.loadingIndicator}>
            <View style={styles.spinner} />
          </View>
          <Text style={[Typography.styles.body, styles.analysisText]}>
            Analyzing facial structure...
          </Text>
        </GlassCard>
      </View>
    );
  };

  const renderActionButtons = () => {
    if (!capturedImage || isAnalyzing) return null;

    return (
      <View style={styles.actionContainer}>
        <View style={styles.buttonRow}>
          <GlassButton
            title="Retake"
            onPress={handleRetake}
            variant="secondary"
            size="md"
            style={styles.retakeButton}
          />
          <GlassButton
            title="Continue"
            onPress={onNext}
            variant="primary"
            size="md"
            glow={true}
            style={styles.continueButton}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Camera Background */}
      <View style={styles.cameraContainer}>
        <CameraView
          onImageCaptured={handleImageCapture}
          overlayType="face-guide"
        />
      </View>

      {/* Dark overlay when captured */}
      {capturedImage && (
        <View style={styles.capturedOverlay} />
      )}

      {/* Top Instruction Card */}
      {renderInstructionCard()}

      {/* Analysis Progress */}
      {renderAnalysisProgress()}

      {/* Action Buttons */}
      {renderActionButtons()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.absoluteBlack,
  },
  cameraContainer: {
    flex: 1,
  },
  capturedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.absoluteBlack,
    opacity: 0.5,
  },
  instructionContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  instructionCard: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  instructionTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  instructionText: {
    textAlign: 'center',
    color: Colors.mutedText,
    lineHeight: 20,
  },
  stepIndicator: {
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.glassWhite,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  stepText: {
    color: Colors.holographicSilver,
    fontWeight: Typography.weights.medium,
  },
  analysisContainer: {
    position: 'absolute',
    bottom: 140,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  analysisCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingIndicator: {
    marginBottom: 12,
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: Colors.glassWhite,
    borderTopColor: Colors.holographicSilver,
    borderRadius: 12,
    // Note: In production, you'd use a proper animated spinner
  },
  analysisText: {
    color: Colors.primaryText,
    textAlign: 'center',
  },
  actionContainer: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  retakeButton: {
    flex: 1,
  },
  continueButton: {
    flex: 1,
  },
});

export default FaceCaptureScreen;