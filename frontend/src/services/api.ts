// Mirror AI React Native - API Service

import axios from 'axios';
import { AnalysisResponse } from '../types';

const API_BASE_URL = __DEV__
  ? 'http://localhost:8000/api/v1' // Development
  : 'https://your-production-api.com/api/v1'; // Production

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use((config) => {
  console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface FaceAnalysisRequest {
  image_data: string;
  session_token?: string;
}

export interface ToolAnalysisRequest {
  image_data: string;
  session_token: string;
}

class AnalysisAPI {
  /**
   * Convert file URI to base64 for API
   */
  async uriToBase64(uri: string): Promise<string> {
    // In React Native, you'd use react-native-fs or similar
    // For demo purposes, returning mock data
    return 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAAAABAQABAQABAQEBAQABAQEBAQEBAQEBAQA...';
  }

  /**
   * Analyze facial features
   */
  async analyzeFace(imageUri: string, sessionToken?: string): Promise<AnalysisResponse> {
    try {
      const imageData = await this.uriToBase64(imageUri);

      const response = await apiClient.post<AnalysisResponse>('/analysis/face', {
        image_data: imageData,
        session_token: sessionToken,
      });

      return response.data;
    } catch (error) {
      return this.handleError(error, 'Face analysis failed');
    }
  }

  /**
   * Analyze makeup tools and products
   */
  async analyzeTools(imageUri: string, sessionToken: string): Promise<AnalysisResponse> {
    try {
      const imageData = await this.uriToBase64(imageUri);

      const response = await apiClient.post<AnalysisResponse>('/analysis/tools', {
        image_data: imageData,
        session_token: sessionToken,
      });

      return response.data;
    } catch (error) {
      return this.handleError(error, 'Tool analysis failed');
    }
  }

  /**
   * Complete profile creation
   */
  async completeProfile(sessionToken: string): Promise<AnalysisResponse> {
    try {
      const response = await apiClient.post<AnalysisResponse>('/analysis/complete', {
        session_token: sessionToken,
      });

      return response.data;
    } catch (error) {
      return this.handleError(error, 'Profile completion failed');
    }
  }

  /**
   * Mock API for demo purposes
   */
  async mockFaceAnalysis(): Promise<AnalysisResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            face_analysis: {
              face_shape: 'diamond',
              skin_tone: {
                undertone: 'warm',
                depth: 'medium',
              },
              features: {
                eye_shape: 'almond',
                eyebrow_shape: 'arched',
                lip_shape: 'full',
              },
              skin_condition: {
                type: 'combination',
                concerns: [],
              },
              confidence: 0.94,
            },
            session_token: 'mock-session-token',
          },
          processing_time: 2.34,
        });
      }, 2000);
    });
  }

  async mockToolAnalysis(): Promise<AnalysisResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            tool_analysis: {
              tools: [
                { id: '1', type: 'brush', category: 'foundation', name: 'Foundation Brush', detected: true, confidence: 0.95 },
                { id: '2', type: 'brush', category: 'eyeshadow', name: 'Blending Brush', detected: true, confidence: 0.88 },
                { id: '3', type: 'sponge', category: 'application', name: 'Beauty Blender', detected: true, confidence: 0.92 },
              ],
              products: [
                {
                  id: '1',
                  type: 'lipstick',
                  colors: [
                    {
                      id: 'lip1',
                      geminiDescription: 'deep burgundy red',
                      rgb: [139, 69, 69],
                      hex: '#8B4545',
                      hsl: [0, 34, 41],
                      makeupCategory: 'bold_red',
                      undertone: 'cool',
                      finish: 'matte',
                    },
                  ],
                },
              ],
              constraints: [
                'Foundation application may require finger blending',
                'Consider adding a detail brush for precision',
              ],
              completeness: {
                essential: 85,
                recommended: 72,
              },
            },
          },
          processing_time: 3.12,
        });
      }, 2500);
    });
  }

  /**
   * Handle API errors
   */
  private handleError(error: any, defaultMessage: string): AnalysisResponse {
    const errorMessage = error.response?.data?.error || error.message || defaultMessage;

    return {
      success: false,
      error: errorMessage,
      processing_time: 0,
    };
  }
}

// Export singleton instance
export const analysisAPI = new AnalysisAPI();