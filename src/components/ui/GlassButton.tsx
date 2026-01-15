import React from 'react';
import {
  TouchableOpacity,
  Text,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from '@react-native-community/blur';
import { Colors } from '../../styles/colors';
import { Typography } from '../../styles/typography';

interface GlassButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  glow?: boolean;
}

const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  glow = false,
}) => {
  const sizeConfig = {
    sm: { padding: 12, fontSize: Typography.caption },
    md: { padding: 16, fontSize: Typography.body },
    lg: { padding: 20, fontSize: Typography.h4 },
  };

  const config = sizeConfig[size];

  const containerStyle: ViewStyle = {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: variant === 'primary' ? Colors.holographicSilver : Colors.glassBorder,
    opacity: disabled ? 0.5 : 1,
    shadowColor: glow ? Colors.holographicSilver : Colors.shadowLight,
    shadowOffset: { width: 0, height: glow ? 8 : 4 },
    shadowOpacity: glow ? 0.6 : 0.2,
    shadowRadius: glow ? 16 : 8,
    elevation: glow ? 8 : 4,
    ...style,
  };

  const textStyle: TextStyle = {
    ...Typography.styles.body,
    fontSize: config.fontSize,
    fontWeight: Typography.weights.semiBold,
    textAlign: 'center',
    color: variant === 'primary' ? Colors.primaryText : Colors.holographicSilver,
  };

  const gradientColors = variant === 'primary'
    ? [Colors.glassStrong, Colors.glassWhite]
    : [Colors.glassWhite, 'rgba(255, 255, 255, 0.05)'];

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      <BlurView
        style={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}
        blurType="light"
        blurAmount={15}
      />
      <LinearGradient
        colors={gradientColors}
        style={{
          padding: config.padding,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {loading && (
          <ActivityIndicator
            size="small"
            color={Colors.holographicSilver}
            style={{ marginRight: 8 }}
          />
        )}
        <Text style={textStyle}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default GlassButton;