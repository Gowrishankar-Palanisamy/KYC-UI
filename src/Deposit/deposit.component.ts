import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService, PaymentMethod, User } from '../services/data.service';

@Component({
  selector: 'app-deposit',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './deposit.component.html',
  styleUrls: ['./deposit.component.css']
})
export class DepositComponent {
  private router = inject(Router);
  private dataService = inject(DataService);
  
  // Step management
  currentStep: number = 1;

  user = signal<User>({
    id: 0,
    name: '',
    email: '',
    phone: '',
    panNumber: '',
    memberSince: '',
    availableCredit: 0,
    creditLimit: 0,
    usedCredit: 0
  });
  
  // Interest payment details
  currentMonth = signal('June 2026');
  principalAmount = signal(0);
  interestRate = signal(0);
  interestDue = signal(0);
  totalAmount = signal(0);
  dueDate = signal('');
  paymentMethods: PaymentMethod[] = [];

  constructor() {
    this.loadData();
    this.paymentDetails();
  }

  private loadData(): void {
    const currentUser = localStorage.getItem('currentUser');

    if (currentUser) {
      this.user.set(JSON.parse(currentUser));
    }
  }
  
  // Payment method
  selectedPaymentMethod: string = '';
  
  // Messages - using signals for reactivity
  errorMessage = signal<string>('');
  successMessage = signal<string>('');
  transactionId: string = '';
  updatedAvailableCredit = signal<number>(0);

  nextStep() {
    if (this.currentStep === 2 && !this.selectedPaymentMethod) {
      this.errorMessage.set('Please select a payment method');
      return;
    }
    
    this.errorMessage.set('');
    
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
      this.errorMessage.set('');
    }
  }

  selectPaymentMethod(method: string) {
    this.selectedPaymentMethod = method;
    this.errorMessage.set('');
  }

  getPaymentMethodName(): string {
    switch(this.selectedPaymentMethod) {
      case 'upi': return 'UPI Payment';
      case 'card': return 'Credit/Debit Card';
      case 'netbanking': return 'Net Banking';
      default: return '';
    }
  }

  generateTransactionId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    this.transactionId = `TXN${timestamp}${random}`;
  }

  paymentDetails() {
    const currentUser = JSON.parse(
      localStorage.getItem('currentUser') || '{}'
    );

    this.dataService.getDepositDetails(currentUser.id)
      .subscribe({
        next: (res) => {
          this.currentMonth.set(res.currentMonth);
          this.principalAmount.set(res.principalAmount);
          this.interestRate.set(res.interestRate);
          this.interestDue.set(res.interestDue);
          this.totalAmount.set(res.totalAmount);
          this.dueDate.set(res.dueDate);
          
          // Load payment methods if available
          if (res.paymentMethods && res.paymentMethods.length > 0) {
            this.paymentMethods = res.paymentMethods;
          } else {
            // Fallback to hardcoded payment methods
            this.paymentMethods = [
              { id: 'upi', name: 'UPI Payment', icon: 'upi' },
              { id: 'card', name: 'Credit/Debit Card', icon: 'card' },
              { id: 'netbanking', name: 'Net Banking', icon: 'bank' }
            ];
          }
        }
      });
  }

  confirmPayment() {
    const currentUser = JSON.parse(
      localStorage.getItem('currentUser') || '{}'
    );

    const payload = {
      userId: currentUser.id,
      amountPaid: this.totalAmount()
    };

    this.dataService
      .payInterest(payload)
      .subscribe({
        next: (response: any) => {

          currentUser.availableCredit =
            response.availableCredit;

          currentUser.usedCredit =
            response.usedCredit;

          localStorage.setItem(
            'currentUser',
            JSON.stringify(currentUser)
          );

          // Update signals
          this.successMessage.set('Payment completed successfully');
          this.updatedAvailableCredit.set(response.availableCredit);
          
          // Update user signal
          this.user.update(u => ({
            ...u,
            availableCredit: response.availableCredit,
            usedCredit: response.usedCredit
          }));

        },

        error: (err) => {
          this.errorMessage.set(
            err.error || 'Payment failed'
          );
        }
      });
  }

  navigateBack(): void {
    this.router.navigate(['/home']);
  }
}