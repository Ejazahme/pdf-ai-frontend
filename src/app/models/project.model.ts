// src/app/models/project.model.ts

export type ProjectStatus =
  | 'created'
  | 'extracting_images'
  | 'done_extraction'
  | 'processing'
  | 'partially_completed'
  | 'completed'
  | 'failed';

export interface Project {
  id: string;
  name: string;
  prompt: string;
  pdf_path: string;
  status: ProjectStatus;
  total_images: number;
  total_completed: number;
  total_failed: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectRequest {
  name: string;
  prompt: string;
}
