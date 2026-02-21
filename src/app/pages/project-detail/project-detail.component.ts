// src/app/pages/project-detail/project-detail.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Project } from '../../models/project.model';
import { ImageResult } from '../../models/image-result.model';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss'],
})
export class ProjectDetailComponent implements OnInit {
  project: Project | null = null;
  imageResults: ImageResult[] = [];
  isLoading = true;
  errorMessage = '';

  // Per-image retry dialog
  showRetryDialog = false;
  retryImage: ImageResult | null = null;
  retryPrompt = '';
  retryingImageId: string | null = null;

  // Lightbox
  selectedImage: ImageResult | null = null;
  promptExpanded = false;
  lightboxPromptExpanded = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProject(id);
    }
  }

  loadProject(id: string): void {
    this.isLoading = true;
    this.api.getProject(id).subscribe({
      next: (project) => {
        this.project = project;
        this.loadImages(id);
      },
      error: (err) => {
        this.errorMessage = err?.error?.error || 'Failed to load project.';
        this.isLoading = false;
      },
    });
  }

  loadImages(projectId: string): void {
    this.api.getImagesForProject(projectId).subscribe({
      next: (results) => {
        this.imageResults = results;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = err?.error?.error || 'Failed to load images.';
        this.isLoading = false;
      },
    });
  }

  openRetryDialog(image: ImageResult, event: Event): void {
    event.stopPropagation();
    this.retryImage = image;
    // Pre-fill with this image's own prompt (falls back to project prompt for brand-new images)
    this.retryPrompt = image.image_prompt || this.project?.prompt || '';
    this.showRetryDialog = true;
  }

  cancelRetry(): void {
    this.showRetryDialog = false;
    this.retryImage = null;
    this.retryPrompt = '';
  }

  confirmRetry(): void {
    if (!this.retryImage || this.retryingImageId) return;

    const imageId = this.retryImage.id;
    const prompt = this.retryPrompt.trim();

    this.retryingImageId = imageId;
    this.showRetryDialog = false;
    this.retryImage = null;

    this.api.retryImage(imageId, prompt).subscribe({
      next: (updated) => {
        // Replace the updated image in the list
        const idx = this.imageResults.findIndex((r) => r.id === imageId);
        if (idx !== -1) this.imageResults[idx] = updated;
        this.retryingImageId = null;
        // Reload project to get fresh counters/status
        if (this.project) this.loadProject(this.project.id);
      },
      error: (err) => {
        this.errorMessage = err?.error?.error || 'Retry failed.';
        this.retryingImageId = null;
      },
    });
  }

  openLightbox(image: ImageResult): void {
    this.selectedImage = image;
    this.lightboxPromptExpanded = false;
  }

  downloadImage(url: string, filename: string, event?: Event): void {
    if (event) event.stopPropagation();
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
      })
      .catch(() => window.open(url, '_blank'));
  }

  downloadAllImages(): void {
    if (!this.project) return;
    const url = this.api.getProjectPdfUrl(this.project.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-results-${this.project.name}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  closeLightbox(): void {
    this.selectedImage = null;
  }

  get completedCount(): number {
    return this.imageResults.filter((r) => r.status === 'completed').length;
  }

  get failedCount(): number {
    return this.imageResults.filter((r) => r.status === 'failed').length;
  }

  getStatusClass(status: string): string {
    const m: Record<string, string> = {
      pending: 'badge-pending',
      generating: 'badge-processing',
      completed: 'badge-done',
      failed: 'badge-failed',
    };
    return m[status] || 'badge-pending';
  }

  getProjectStatusClass(status: string): string {
    const m: Record<string, string> = {
      created: 'badge-pending',
      extracting_images: 'badge-processing',
      done_extraction: 'badge-processing',
      processing: 'badge-processing',
      partially_completed: 'badge-partial',
      completed: 'badge-done',
      failed: 'badge-failed',
    };
    return m[status] || 'badge-pending';
  }
}
