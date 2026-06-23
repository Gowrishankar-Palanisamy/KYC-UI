import { Component, ChangeDetectionStrategy,ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DataService, Transaction } from '../services/data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-account-statement',
  templateUrl: './account-statement.component.html',
  styleUrls: ['./account-statement.component.css'],
  // changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class AccountStatementComponent {

  private router = inject(Router);
  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);

  creditLimit = 0;
  availableCredit = 0;
  transactions: Transaction[] = [];

  constructor() {
    this.loadData();
  }

  private loadData(): void {

    const currentUser =
      localStorage.getItem('currentUser');

    if (!currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    const user = JSON.parse(currentUser);

    this.creditLimit = user.creditLimit || 0;
    this.availableCredit = user.availableCredit || 0;

    this.dataService
      .getStatement(user.id)
      .subscribe({
        next: (response) => {
          this.transactions = response;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(error);
        }
      });
  }

  navigateBack(): void {
    this.router.navigate(['/home']);
  }
}