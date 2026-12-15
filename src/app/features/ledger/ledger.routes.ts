import { Routes } from '@angular/router';
import { guard } from '../../core/policy';
export const ledgerRoutes: Routes = [
  '',
  'clientes',
  'clientes/:clientId',
  'cuentas',
  'cuentas/:accountId',
  'movimientos',
].map((path) => ({
  path,
  pathMatch: 'full',
  canActivate: [guard({ permission: 'ledger:manage' })],
  loadComponent: () => import('./ledger').then((m) => m.Ledger),
}));
