import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import WelcomeScreen from './src/screens/WelcomeScreen';
import FaceCaptureScreen from './src/screens/FaceCaptureScreen';
import SemanticAuditScreen from './src/screens/SemanticAuditScreen';
import { analysisAPI } from './src/services/api';
import { UserProfile } from './src/types';

type AppState = 'welcome' | 'face_capture' | 'tool_capture' | 'processing' | 'complete' | 'semantic_audit';

const App: React.FC = () => {
  const [currentState, setCurrentState] = useState<AppState>('welcome');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartAnalysis = () => {
    setCurrentState('face_capture');
  };

  const handleFaceImageCaptured = async (imageUri: string) => {
    setIsLoading(true);

    try {
      // Use mock API for demo
      const response = await analysisAPI.mockFaceAnalysis();

      if (response.success && response.data) {
        setSessionToken(response.data.session_token);
        setCurrentState('tool_capture');
      } else {
        throw new Error(response.error || 'Face analysis failed');
      }
    } catch (error) {
      Alert.alert(
        'Analysis Error',
        error instanceof Error ? error.message : 'Something went wrong',
        [{ text: 'Try Again', onPress: () => setCurrentState('face_capture') }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFaceNext = () => {
    setCurrentState('tool_capture');
  };

  const handleToolsAnalyzed = async (imageUri: string) => {
    if (!sessionToken) return;

    setIsLoading(true);

    try {
      // Use mock API for demo
      const response = await analysisAPI.mockToolAnalysis();

      if (response.success && response.data) {
        setCurrentState('processing');

        // Simulate profile completion
        setTimeout(() => {
          const mockProfile: UserProfile = {
            id: 'user-123',
            faceAnalysis: {
              faceShape: 'diamond',
              skinTone: { undertone: 'warm', depth: 'medium' },
              features: {
                eyeShape: 'hooded',
                eyebrowShape: 'arched',
                lipShape: 'full',
              },
              skinCondition: { type: 'combination', concerns: [] },
              confidence: 0.94,
            },
            toolAnalysis: response.data.tool_analysis,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          setUserProfile(mockProfile);
          setCurrentState('semantic_audit');
        }, 2000);
      } else {
        throw new Error(response.error || 'Tool analysis failed');
      }
    } catch (error) {
      Alert.alert(
        'Analysis Error',
        error instanceof Error ? error.message : 'Something went wrong',
        [{ text: 'Try Again', onPress: () => setCurrentState('tool_capture') }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentState('welcome');
    setSessionToken(null);
    setUserProfile(null);
    setIsLoading(false);
  };

  const handleProceedToSimulation = () => {
    // TODO: Navigate to Phase 2 (SHMT Integration)
    console.log('Proceeding to Phase 2: SHMT Integration...');
    // For now, reset to start over
    handleReset();
  };

  const handleBackToCapture = () => {
    setCurrentState('face_capture');
  };

  const renderCurrentScreen = () => {
    switch (currentState) {
      case 'welcome':
        return <WelcomeScreen onStartAnalysis={handleStartAnalysis} />;

      case 'face_capture':
        return (
          <FaceCaptureScreen
            onImageCaptured={handleFaceImageCaptured}
            onNext={handleFaceNext}
          />
        );

      case 'semantic_audit':
        if (!userProfile) {
          return <WelcomeScreen onStartAnalysis={handleStartAnalysis} />;
        }
        return (
          <SemanticAuditScreen
            userProfile={userProfile}
            onProceedToSimulation={handleProceedToSimulation}
            onBack={handleBackToCapture}
          />
        );

      // Add other screens here when implemented
      // case 'tool_capture':
      // case 'processing':
      // case 'complete':

      default:
        return <WelcomeScreen onStartAnalysis={handleStartAnalysis} />;
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      {renderCurrentScreen()}
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;