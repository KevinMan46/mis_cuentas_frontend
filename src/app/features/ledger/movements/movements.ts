import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { soles, cents, date, tone } from '../utils/money';
import { Movement } from '../models/records';
@Component({ selector: 'app-movements', imports: [RouterLink], templateUrl: './movements.html' })
export class MovementsTable {
  history = input.required<Movement[]>();
  loading = input.required<boolean>();
  inspect = output<{ row: Movement; remove: boolean }>();
  date = date;
  cents = cents;
  soles = soles;
  tone = tone;
}
