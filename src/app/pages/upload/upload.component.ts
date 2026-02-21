// src/app/pages/upload/upload.component.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss'],
})
export class UploadComponent {
  projectName = '';
  prompt = '';
  selectedFile: File | null = null;
  isLoading = false;
  errorMessage = '';

  constructor(
    private api: ApiService,
    private router: Router,
  ) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = null;
    this.errorMessage = '';
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        this.selectedFile = file;
      } else {
        this.errorMessage = 'Please select a PDF file.';
      }
    }
  }

  get isFormValid(): boolean {
    return (
      this.projectName.trim().length > 0 &&
      this.prompt.trim().length > 0 &&
      this.selectedFile !== null
    );
  }

  submit(): void {
    if (!this.isFormValid || this.isLoading || !this.selectedFile) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.api
      .createProject(this.projectName.trim(), this.prompt.trim(), this.selectedFile)
      .subscribe({
        next: (project) => {
          this.isLoading = false;
          this.router.navigate(['/project', project.id]);
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage =
            err?.error?.error || err?.message || 'An unexpected error occurred. Please try again.';
        },
      });
  }
}
