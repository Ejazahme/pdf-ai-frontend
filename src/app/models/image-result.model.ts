// src/app/models/image-result.model.ts

export type ImageStatus = 'pending' | 'generating' | 'completed' | 'failed';

export interface ImageResult {
  id: string;
  project_id: string;
  page_number: number;
  image_path: string;
  image_url: string; // original extracted page
  gemini_image_path: string;
  gemini_image_url: string; // AI-result image (= image_url in simulation mode)
  image_prompt: string; // prompt used for this specific image
  status: ImageStatus;
  error_message: string;
  created_at: string;
  updated_at: string;
}
