import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { soles, state, tone } from '../utils/money';
import { Client, fullname } from '../models/records';
@Component({ selector: 'app-clients', imports: [RouterLink], templateUrl: './clients.html' })
export class PeopleTable {
  people = input.required<Client[]>();
  complete = input.required<boolean>();
  balances = input.required<Map<string, bigint>>();
  quick = output<{ client: string; negative: boolean }>();
  fullname = fullname;
  soles = soles;
  tone = tone;
  state = state;
  balance = (key: string) => this.balances().get(key) ?? 0n;
}
