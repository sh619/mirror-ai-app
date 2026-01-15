import React from 'react';
import { View, ViewStyle } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { Colors } from '../../styles/colors';
import { GlassCardProps } from '../../types';

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  blur = 'medium',
  opacity = 0.1,
}) => {
  const blurAmount = {
    light: 5,
    medium: 15,
    heavy: 25,
  };

  const containerStyle: ViewStyle = {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    ...style,
  };

  const contentStyle: ViewStyle = {
    backgroundColor: `rgba(255, 255, 255, ${opacity})`,
    padding: 20,
  };

  return (
    <View style={containerStyle}>
      <BlurView
        style={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}
        blurType="light"
        blurAmount={blurAmount[blur]}
      />
      <View style={contentStyle}>
        {children}
      </View>
    </View>
  );
};

export default GlassCard;