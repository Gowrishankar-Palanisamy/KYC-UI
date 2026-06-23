import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataService, CreditLimit, CardDetails, RechargeService, User } from '../services/data.service';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [CommonModule, FormsModule]
})
export class HomeComponent {
  private router = inject(Router);
  private dataService = inject(DataService);

  sidebarCollapsed = false;
  searchQuery = '';
  activeMenu = 'dashboard';

  // Credit Limit Data - using signals for reactivity
  creditLimit = signal(0);
  usedCredit = signal(0);
  availableCredit = signal(0);
  creditUsagePercentage = signal(0);

  // Card Details
  cardNumber = signal('');
  cardHolder = signal('');
  cardExpiry = signal('');
  cardType = signal('');

  // Recharge Services
  rechargeServices = signal<RechargeService[]>([]);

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
    this.loadUserFromLocalStorage();
  }

  private loadData(): void {
    this.dataService.getCreditLimit().subscribe(data => {
      this.creditLimit.set(data.total);
      this.usedCredit.set(data.used);
      this.availableCredit.set(data.available);
      // Calculate percentage locally
      const percentage = data.total > 0 ? (data.used / data.total) * 100 : 0;
      this.creditUsagePercentage.set(percentage);
    });

    this.dataService.getCardDetails().subscribe(data => {
      this.cardNumber.set(data.number);
      this.cardHolder.set(data.holderName);
      this.cardExpiry.set(data.expiryDate);
      this.cardType.set(data.type);
    });

    this.dataService.getRechargeServices().subscribe(data => {
      this.rechargeServices.set(data);
    });
  }

  private loadUserFromLocalStorage(): void {
    const currentUser = localStorage.getItem('currentUser');
    
    if (currentUser) {
      try {
        const userData = JSON.parse(currentUser);
        this.user.set(userData);
        
        // Calculate credit usage percentage
        const percentage = userData.creditLimit > 0 
          ? (userData.usedCredit / userData.creditLimit) * 100 
          : 0;
        this.creditUsagePercentage.set(percentage);
      } catch (error) {
        console.error('Error parsing user data from localStorage', error);
        this.router.navigate(['/login']);
      }
    } else {
      // No user logged in, redirect to login
      this.router.navigate(['/login']);
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  setActiveMenu(menu: string): void {
    this.activeMenu = menu;
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
  }

  navigateToDeposit(): void {
    this.router.navigate(['/deposit']);
  }

  navigateToWithdraw(): void {
    this.router.navigate(['/withdraw']);
  }

  navigateToAccountStatement(): void {
    this.router.navigate(['/account-statement']);
  }

  navigateToContactUs(): void {
    // Add contact us route or functionality
    console.log('Contact Us clicked');
  }

  handleRecharge(type: string): void {
    console.log('Recharge/Bill payment for:', type);
    // Add recharge/bill payment functionality
    // This could navigate to a payment page or open a modal
  }

  logout(): void {
    this.router.navigate(['/login']);
  }
}
