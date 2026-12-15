import { Component, input } from '@angular/core';

import { soles } from '../utils/money';
import type { summary } from '../models/records';
@Component({ selector: 'app-dashboard', imports: [], templateUrl: './dashboard.html' })
export class Overview {
  stats = input.required<ReturnType<typeof summary>>();
  clients = input.required<number>();
  accounts = input.required<number>();
  soles = soles;
}
