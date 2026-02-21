import { Routes } from '@angular/router';
import { UploadComponent } from './pages/upload/upload.component';
import { ProjectsListComponent } from './pages/projects-list/projects-list.component';
import { ProjectDetailComponent } from './pages/project-detail/project-detail.component';

export const routes: Routes = [
  { path: '', component: UploadComponent },
  { path: 'projects', component: ProjectsListComponent },
  { path: 'project/:id', component: ProjectDetailComponent },
  { path: '**', redirectTo: '' },
];
