import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useEffect,
} from 'react-native-reanimated';

import GlassCard from '../components/ui/GlassCard';
import GlassButton from '../components/ui/GlassButton';
import { Colors } from '../styles/colors';
import { Typography } from '../styles/typography';

const { width, height } = Dimensions.get('window');

interface WelcomeScreenProps {
  onStartAnalysis: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStartAnalysis }) => {
  const floatingAnimation = useSharedValue(0);

  useEffect(() => {
    floatingAnimation.value = withRepeat(
      withTiming(1, { duration: 3000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatingAnimation.value * 10 }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.absoluteBlack} />

      {/* Background Gradient */}
      <LinearGradient
        colors={Colors.backgroundGradient}
        style={styles.backgroundGradient}
      />

      {/* Floating Decorative Elements */}
      <View style={styles.decorativeElements}>
        <Animated.View style={[styles.floatingDot, { top: '20%', left: '10%' }, animatedStyle]} />
        <Animated.View style={[styles.floatingDot, { top: '30%', right: '15%', transform: [{ scale: 0.7 }] }]} />
        <Animated.View style={[styles.floatingDot, { bottom: '25%', left: '20%', transform: [{ scale: 0.5 }] }]} />
      </View>

      {/* Main Content */}
      <View style={styles.contentContainer}>
        <GlassCard style={styles.mainCard} blur="medium" opacity={0.1}>
          {/* Logo/Title */}
          <View style={styles.titleContainer}>
            <Text style={[Typography.styles.title, styles.title]}>
              Mirror AI
            </Text>
            <View style={styles.titleUnderline} />
          </View>

          {/* Subtitle */}
          <Text style={[Typography.styles.body, styles.subtitle]}>
            Professional Makeup Coaching
          </Text>
          <Text style={[Typography.styles.body, styles.subtitle]}>
            powered by AI
          </Text>

          {/* Phase Indicator */}
          <View style={styles.phaseContainer}>
            <Text style={[Typography.styles.caption, styles.phaseText]}>
              PHASE 1: SEMANTIC AUDIT
            </Text>
          </View>

          {/* Feature List */}
          <View style={styles.featureList}>
            <FeatureItem text="Advanced facial analysis" />
            <FeatureItem text="Smart tool recognition" />
            <FeatureItem text="Personalized recommendations" />
          </View>

          {/* Start Button */}
          <GlassButton
            title="Start Analysis"
            onPress={onStartAnalysis}
            variant="primary"
            size="lg"
            glow={true}
            style={styles.startButton}
          />
        </GlassCard>

        {/* Bottom Info */}
        <Text style={[Typography.styles.small, styles.bottomText]}>
          Digital Luxury meets Professional Coaching
        </Text>
      </View>
    </View>
  );
};

const FeatureItem: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.featureItem}>
    <View style={styles.featureDot} />
    <Text style={[Typography.styles.caption, styles.featureText]}>
      {text}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.absoluteBlack,
  },
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  floatingDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.holographicSilver,
    opacity: 0.3,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  mainCard: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 32,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 40,
    letterSpacing: 2,
  },
  titleUnderline: {
    width: 60,
    height: 2,
    backgroundColor: Colors.holographicSilver,
    marginTop: 8,
    opacity: 0.6,
  },
  subtitle: {
    textAlign: 'center',
    color: Colors.secondaryText,
    marginBottom: 4,
  },
  phaseContainer: {
    marginTop: 20,
    marginBottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderRadius: 16,
    backgroundColor: Colors.glassWhite,
  },
  phaseText: {
    color: Colors.holographicSilver,
    fontWeight: Typography.weights.medium,
    letterSpacing: 1,
  },
  featureList: {
    alignSelf: 'stretch',
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.holographicSilver,
    marginRight: 12,
    opacity: 0.7,
  },
  featureText: {
    color: Colors.mutedText,
    flex: 1,
  },
  startButton: {
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  bottomText: {
    textAlign: 'center',
    color: Colors.mutedText,
    marginTop: 24,
    fontStyle: 'italic',
  },
});

export default WelcomeScreen;