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
    path: 'ajustes',
    canMatch: [() => inject(CONFIG).features.includes('ledger')],
    canActivate: [guard({ permission: 'ledger:manage' })],
    loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
  },
  {
    path: '',
    canMatch: [() => inject(CONFIG).features.includes('ledger')],
    loadChildren: () => import('./features/ledger/ledger.routes').then((m) => m.ledgerRoutes),
  },
  ...['denied', 'expired', 'error', 'unavailable', '**'].map((path) => ({
    path,
    data: { key: path === '**' ? 'missing' : path },
    loadComponent: () => import('./layout/status').then((m) => m.Status),
  })),
];
