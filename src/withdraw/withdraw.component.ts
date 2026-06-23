import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService, BankAccount , User, WithdrawRequest} from '../services/data.service';

@Component({
  selector: 'app-withdraw',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './withdraw.component.html',
  styleUrls: ['./withdraw.component.css']
})
export class WithdrawComponent {
  private router = inject(Router);
  private dataService = inject(DataService);
  
  // Step management
  currentStep: number = 1;
  
  // Withdrawal details
  withdrawAmount: number | null = null;
  tenureMonths: number | null = null;
  minAmount: number = 100;
  processingDays: string = '';
  interest = signal<number>(0);
  totalDeduction = signal<number>(0);
  
  // Bank account details
  selectedBank: string = '';
  bankAccounts: BankAccount[] = [];

  user = signal<User>({
    name: '',
    email: '',
    phone: '',
    panNumber: '',
    memberSince: '',
    availableCredit: 0,
    creditLimit: 0,
    usedCredit: 0
  });

  constructor() {
    this.loadData();
  }

  private loadData(): void {
    this.dataService.getCreditLimit().subscribe(data => {
      this.user.update(user => ({ ...user, availableCredit: data.available }));
    });

    this.dataService.getBankAccounts().subscribe(data => {
      this.bankAccounts = data;
    });

    this.dataService.getWithdrawalSettings().subscribe(data => {
      this.minAmount = data.minAmount;
      this.processingDays = data.processingDays;
    });

    const currentUser = localStorage.getItem('currentUser');
    
    if (currentUser) {
      try {
        const userData = JSON.parse(currentUser);
        this.user.set(userData);
      } catch (error) {
        console.error('Error parsing user data from localStorage', error);
        this.router.navigate(['/login']);
      }
    } else {
      // No user logged in, redirect to login
      this.router.navigate(['/login']);
    }
  }
  
  // Messages - using signals for reactive updates
  errorMessage: string = '';
  successMessage = signal<string>('');
  transactionId: string = '';
  availableCredit = signal<number>(0);

  nextStep() {
    this.errorMessage = '';
    
    if (this.currentStep === 1) {
      if (!this.withdrawAmount || this.withdrawAmount <= 0) {
        this.errorMessage = 'Please enter a valid amount';
        return;
      }
      if (this.withdrawAmount < this.minAmount) {
        this.errorMessage = `Minimum withdrawal amount is ₹${this.minAmount}`;
        return;
      }
      if (this.withdrawAmount > (this.user()?.availableCredit ?? 0)) {
        this.errorMessage = `Insufficient credit. Maximum available: ₹${this.user()?.availableCredit ?? 0}`;
        return;
      }
      if (!this.tenureMonths || this.tenureMonths <= 0) {
        this.errorMessage = 'Please enter tenure months';
        return;
      }
    }
    
    if (this.currentStep === 2 && !this.selectedBank) {
      this.errorMessage = 'Please select a bank account';
      return;
    }
    
    if (this.currentStep === 3) {
      return;
    }
    
    this.currentStep++;
    
    // Generate transaction ID when moving to step 3
    if (this.currentStep === 3) {
      this.generateTransactionId();
    }
  }

  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.errorMessage = '';
    }
  }

  selectBank(bankId: string) {
    this.selectedBank = bankId;
    this.errorMessage = '';
  }

  getBankDetails() {
    return this.bankAccounts.find(bank => bank.id.toString() === this.selectedBank);
  }

  generateTransactionId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    this.transactionId = `WTH${timestamp}${random}`;
  }

  confirmWithdrawal() {

  this.errorMessage = '';
  this.successMessage.set('');

  const currentUser = localStorage.getItem('currentUser');

  if (!currentUser) {
    this.errorMessage = 'User not found';
    return;
  }

  const user = JSON.parse(currentUser);

  const request = {
    userId: user.id,
    withdrawAmount: this.withdrawAmount ?? 0,
    tenureMonths: this.tenureMonths ?? 0
  };

  this.dataService.withdraw(request)
    .subscribe({
      next: (response) => {

        this.successMessage.set(response.message);
        this.availableCredit.set(response.availableCredit);
        this.interest.set(response.totalInterest);
        this.totalDeduction.set(response.totalAvailabity);

        // Update local storage values
        const updatedUser = {
          ...user,
          availableCredit: response.availableCredit,
          usedCredit: response.usedCredit
        };

        localStorage.setItem(
          'currentUser',
          JSON.stringify(updatedUser)
        );

        this.user.set(updatedUser);

        console.log('Withdrawal Success', response);

      },

      error: (error) => {

        console.error(error);

        if (error.error) {
          this.errorMessage = error.error;
        }
        else {
          this.errorMessage =
            'Withdrawal failed. Please try again.';
        }
      }
    });
}

  navigateBack(): void {
    this.router.navigate(['/home']);
  }
}
