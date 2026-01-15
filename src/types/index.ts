// Mirror AI React Native - TypeScript Types

export interface FaceAnalysis {
  faceShape: 'diamond' | 'round' | 'oval' | 'square' | 'heart' | 'oblong';
  skinTone: {
    undertone: 'warm' | 'cool' | 'neutral' | 'olive';
    depth: 'fair' | 'light' | 'medium' | 'tan' | 'deep' | 'rich';
  };
  features: {
    eyeShape: 'almond' | 'round' | 'hooded' | 'monolid' | 'downturned' | 'upturned';
    eyebrowShape: 'arched' | 'straight' | 'soft-angled' | 'rounded';
    lipShape: 'full' | 'thin' | 'wide' | 'small' | 'heart' | 'downturned';
  };
  skinCondition: {
    type: 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive';
    concerns: string[];
  };
  confidence: number;
}

export interface MakeupColor {
  id: string;
  geminiDescription: string;
  rgb: [number, number, number];
  hex: string;
  hsl: [number, number, number];
  makeupCategory: string;
  undertone: 'warm' | 'cool' | 'neutral';
  finish?: 'matte' | 'satin' | 'shimmer' | 'metallic' | 'gloss';
}

export interface MakeupTool {
  id: string;
  type: 'brush' | 'sponge' | 'applicator' | 'tool';
  category: string;
  name: string;
  detected: boolean;
  confidence: number;
}

export interface MakeupProduct {
  id: string;
  type: 'lipstick' | 'eyeshadow' | 'blush' | 'foundation' | 'concealer' | 'bronzer' | 'highlighter';
  colors: MakeupColor[];
  brand?: string;
  finish?: string;
}

export interface ToolAnalysis {
  tools: MakeupTool[];
  products: MakeupProduct[];
  constraints: string[];
  completeness: {
    essential: number;
    recommended: number;
  };
}

export interface UserProfile {
  id: string;
  faceAnalysis: FaceAnalysis;
  toolAnalysis: ToolAnalysis;
  createdAt: string;
  updatedAt: string;
}

// Navigation Types
export type RootStackParamList = {
  Welcome: undefined;
  FaceCapture: undefined;
  ToolCapture: { sessionToken: string };
  Processing: { sessionToken: string };
  ProfileComplete: { userProfile: UserProfile };
};

// Component Props
export interface GlassCardProps {
  children: React.ReactNode;
  style?: any;
  blur?: 'light' | 'medium' | 'heavy';
  opacity?: number;
}

export interface CameraProps {
  onImageCaptured: (imageUri: string) => void;
  overlayType?: 'face-guide' | 'tool-detection' | 'none';
}

// API Types
export interface AnalysisResponse {
  success: boolean;
  data?: any;
  error?: string;
  processing_time: number;
  session_token?: string;
}