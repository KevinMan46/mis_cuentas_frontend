import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { soles, cents, state, tone } from '../utils/money';
import { Account, title } from '../models/records';
@Component({ selector: 'app-accounts', imports: [RouterLink], templateUrl: './accounts.html' })
export class AccountsTable {
  accounts = input.required<Account[]>();
  names = input.required<Map<string, string>>();
  quick = output<{ account: Account; negative: boolean }>();
  title = title;
  cents = cents;
  soles = soles;
  tone = tone;
  state = state;
}
