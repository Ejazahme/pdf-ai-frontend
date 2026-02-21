// src/app/services/api.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Project } from '../models/project.model';
import { ImageResult } from '../models/image-result.model';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // ─── Projects ─────────────────────────────────────────────────────────────

  /** List all projects */
  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.base}/projects/`);
  }

  /** Get a single project by id */
  getProject(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.base}/projects/${id}/`);
  }

  /**
   * Create a new project and upload a single PDF file.
   * @param name   Project name
   * @param prompt Gemini prompt
   * @param file   Single PDF File object
   */
  createProject(name: string, prompt: string, file: File): Observable<Project> {
    const form = new FormData();
    form.append('name', name);
    form.append('prompt', prompt);
    form.append('file', file, file.name);
    return this.http.post<Project>(`${this.base}/projects/create/`, form);
  }

  /** Retry project processing with the same prompt */
  retryProject(id: string): Observable<Project> {
    return this.http.post<Project>(`${this.base}/projects/${id}/retry/`, {});
  }

  /**
   * Retry a single image with an optional new prompt.
   * If prompt is empty the backend keeps the existing project prompt.
   */
  retryImage(imageId: string, prompt: string): Observable<ImageResult> {
    return this.http.post<ImageResult>(`${this.base}/images/${imageId}/retry/`, { prompt });
  }

  // ─── Images ───────────────────────────────────────────────────────────────

  /** Get all image results for a project */
  getImagesForProject(projectId: string): Observable<ImageResult[]> {
    return this.http.get<ImageResult[]>(`${this.base}/images/project/${projectId}/`);
  }

  /** Get a single image result */
  getImageDetail(imageId: string): Observable<ImageResult> {
    return this.http.get<ImageResult>(`${this.base}/images/${imageId}/detail/`);
  }

  /** Returns the direct URL to download all AI images for a project as a PDF */
  getProjectPdfUrl(projectId: string): string {
    return `${this.base}/images/project/${projectId}/download-pdf/`;
  }
}
