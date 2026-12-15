import { Routes, Router } from '@angular/router';
import { inject } from '@angular/core';
import { CONFIG } from './core/config';
import { guard, Access } from './core/policy';
export const routes: Routes = [
  {
    path: 'login',
    canActivate: [() => !inject(Access).user() || inject(Router).parseUrl('/')],
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: '',
    pathMatch: 'full',
    canActivate: [guard()],
    loadComponent: () => import('./features/dashboard/home').then((m) => m.Home),
  },
  // example:start
  {
    path: 'example',
    canMatch: [() => inject(CONFIG).features.includes('example')],
    canActivate: [guard({ permission: 'example.read' })],
    canDeactivate: [(page: { leave: () => boolean }) => !inject(Access).user() || page.leave()],
    loadComponent: () => import('./features/example/records').then((m) => m.Records),
  },
  // example:end
  {
    path: 'files',
    canMatch: [() => inject(CONFIG).features.includes('files')],
    canActivate: [guard({ permission: 'files.read' })],
    loadComponent: () => import('./features/files/files').then((m) => m.Files),
  },
  ...['denied', 'expired', 'error', 'unavailable', '**'].map((path) => ({
    path,
    data: { key: path === '**' ? 'missing' : path },
    loadComponent: () => import('./layout/status').then((m) => m.Status),
  })),
];
