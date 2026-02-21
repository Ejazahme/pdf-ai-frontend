// src/app/pages/projects-list/projects-list.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './projects-list.component.html',
  styleUrls: ['./projects-list.component.scss'],
})
export class ProjectsListComponent implements OnInit {
  projects: Project[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.api.getProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = err?.error?.error || 'Failed to load projects.';
        this.isLoading = false;
      },
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      created: 'badge-created',
      extracting_images: 'badge-processing',
      done_extraction: 'badge-processing',
      processing: 'badge-processing',
      partially_completed: 'badge-partial',
      completed: 'badge-completed',
      failed: 'badge-failed',
    };
    return map[status] || 'badge-created';
  }
}
