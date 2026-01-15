import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from '@react-native-community/blur';
import Icon from 'react-native-vector-icons/MaterialIcons';

import ScannerOverlay from '../components/ui/ScannerOverlay';
import GlassButton from '../components/ui/GlassButton';
import { Colors } from '../styles/colors';
import { Typography } from '../styles/typography';
import { UserProfile } from '../types';

interface SemanticAuditScreenProps {
  userProfile: UserProfile;
  onProceedToSimulation: () => void;
  onBack: () => void;
}

const SemanticAuditScreen: React.FC<SemanticAuditScreenProps> = ({
  userProfile,
  onProceedToSimulation,
  onBack,
}) => {
  const { faceAnalysis, toolAnalysis } = userProfile;

  const renderTopBar = () => (
    <View style={styles.topBar}>
      <BlurView style={styles.topBarBlur} blurType="dark" blurAmount={15} />

      <TouchableOpacity style={styles.topBarButton} onPress={onBack}>
        <Icon name="arrow-back" size={24} color={Colors.primaryText} />
      </TouchableOpacity>

      <View style={styles.topBarCenter}>
        <Text style={[Typography.styles.phaseLabel, styles.phaseText]}>
          PHASE 1
        </Text>
        <Text style={[Typography.styles.pageTitle, styles.titleText]}>
          Semantic Audit
        </Text>
      </View>

      <TouchableOpacity style={styles.topBarButton}>
        <Icon name="more-horiz" size={24} color={Colors.primaryText} />
      </TouchableOpacity>
    </View>
  );

  const renderHeroSection = () => (
    <View style={styles.heroContainer}>
      <View style={styles.heroImageContainer}>
        {/* Mock face image - in production this would be the actual captured image */}
        <ImageBackground
          source={{
            uri: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=500&fit=crop&crop=face',
          }}
          style={styles.heroImage}
          imageStyle={styles.heroImageStyle}
        >
          <View style={styles.heroImageOverlay} />
          <ScannerOverlay isAnalyzing={false} />

          {/* Status Badge */}
          <View style={styles.statusBadgeContainer}>
            <BlurView style={styles.statusBadge} blurType="dark" blurAmount={10}>
              <View style={styles.statusDot} />
              <Text style={Typography.styles.statusLabel}>
                ANALYSIS COMPLETE
              </Text>
            </BlurView>
          </View>
        </ImageBackground>
      </View>
    </View>
  );

  const renderProfileCard = ({
    icon,
    iconColor,
    label,
    value,
    bgGradient
  }: {
    icon: string;
    iconColor?: string;
    label: string;
    value: string;
    bgGradient?: string[];
  }) => (
    <TouchableOpacity style={styles.profileCard} activeOpacity={0.8}>
      <BlurView style={styles.profileCardBlur} blurType="dark" blurAmount={10} />

      <LinearGradient
        colors={bgGradient || Colors.cardGradient}
        style={styles.profileCardGradient}
      >
        <View style={[styles.profileIconContainer, iconColor && { borderColor: iconColor }]}>
          <Icon
            name={icon}
            size={24}
            color={iconColor || Colors.primaryText}
          />
        </View>

        <View style={styles.profileCardContent}>
          <Text style={[Typography.styles.label, styles.profileLabel]}>
            {label.toUpperCase()}
          </Text>
          <Text style={[Typography.styles.cardTitle, styles.profileValue]}>
            {value}
          </Text>
        </View>

        <Icon name="check-circle" size={20} color={Colors.success} style={styles.checkIcon} />
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderUserTruthProfile = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Icon name="face-retouching-natural" size={20} color={Colors.primary} />
        <Text style={[Typography.styles.sectionTitle, styles.sectionTitle]}>
          User Truth Profile
        </Text>
      </View>

      <View style={styles.profileGrid}>
        {renderProfileCard({
          icon: 'diamond',
          label: 'Face Shape',
          value: faceAnalysis.faceShape.charAt(0).toUpperCase() + faceAnalysis.faceShape.slice(1),
        })}

        {renderProfileCard({
          icon: 'visibility',
          label: 'Eye Structure',
          value: faceAnalysis.features.eyeShape.charAt(0).toUpperCase() + faceAnalysis.features.eyeShape.slice(1),
        })}

        {renderProfileCard({
          icon: 'palette',
          iconColor: Colors.warm.text,
          label: 'Undertone',
          value: faceAnalysis.skinTone.undertone.charAt(0).toUpperCase() + faceAnalysis.skinTone.undertone.slice(1),
          bgGradient: [Colors.warm.bg, 'rgba(0, 0, 0, 0.8)'],
        })}
      </View>
    </View>
  );

  const renderInventoryScan = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Icon name="inventory-2" size={20} color={Colors.primary} />
        <Text style={[Typography.styles.sectionTitle, styles.sectionTitle]}>
          Inventory Scan
        </Text>
      </View>

      {/* Detected Tools */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.toolsScroll}
        contentContainerStyle={styles.toolsContainer}
      >
        {toolAnalysis.tools.slice(0, 3).map((tool, index) => (
          <View key={tool.id} style={styles.toolChip}>
            <BlurView style={styles.toolChipBlur} blurType="dark" blurAmount={10} />
            <Icon name="brush" size={16} color={Colors.success} />
            <Text style={[Typography.styles.caption, styles.toolText]}>
              {tool.name}
            </Text>
            <View style={styles.toolIndicator} />
          </View>
        ))}
      </ScrollView>

      {/* Constraint Warning */}
      {toolAnalysis.constraints.length > 0 && (
        <View style={styles.constraintCard}>
          <LinearGradient
            colors={['rgba(245, 158, 11, 0.1)', 'rgba(0, 0, 0, 0.8)']}
            style={styles.constraintGradient}
          >
            <View style={styles.constraintIcon}>
              <Icon name="warning" size={24} color={Colors.warning} />
            </View>

            <View style={styles.constraintContent}>
              <Text style={[Typography.styles.cardTitle, styles.constraintTitle]}>
                Constraint Detected
              </Text>
              <Text style={[Typography.styles.bodySecondary, styles.constraintText]}>
                {toolAnalysis.constraints[0]}
              </Text>
            </View>
          </LinearGradient>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <LinearGradient colors={Colors.backgroundGradient} style={styles.background} />

      {renderTopBar()}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderHeroSection()}
        {renderUserTruthProfile()}
        {renderInventoryScan()}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Sticky Bottom Action */}
      <View style={styles.bottomAction}>
        <BlurView style={styles.bottomActionBlur} blurType="dark" blurAmount={15} />
        <GlassButton
          title="Proceed to Simulation"
          onPress={onProceedToSimulation}
          variant="primary"
          size="lg"
          glow={true}
          style={styles.proceedButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  topBarBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topBarButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
  },
  phaseText: {
    marginBottom: 2,
  },
  titleText: {
    // Typography styles applied
  },
  scrollView: {
    flex: 1,
    marginTop: 100,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  heroContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  heroImageContainer: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  heroImage: {
    flex: 1,
  },
  heroImageStyle: {
    opacity: 0.8,
  },
  heroImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  statusBadgeContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(236, 19, 128, 0.2)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },
  section: {
    marginTop: 32,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    marginLeft: 8,
  },
  profileGrid: {
    gap: 12,
  },
  profileCard: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    marginBottom: 12,
  },
  profileCardBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  profileCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  profileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  profileCardContent: {
    flex: 1,
  },
  profileLabel: {
    marginBottom: 4,
  },
  profileValue: {
    // Typography styles applied
  },
  checkIcon: {
    opacity: 0.8,
  },
  toolsScroll: {
    marginBottom: 16,
  },
  toolsContainer: {
    paddingRight: 16,
    gap: 12,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  toolChipBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  toolText: {
    color: Colors.primaryText,
    marginLeft: 8,
    marginRight: 8,
  },
  toolIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  constraintCard: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  constraintGradient: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'flex-start',
  },
  constraintIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  constraintContent: {
    flex: 1,
  },
  constraintTitle: {
    color: '#fed7aa',
    marginBottom: 4,
  },
  constraintText: {
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 32,
  },
  bottomAction: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  bottomActionBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  proceedButton: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
  },
});

export default SemanticAuditScreen;