import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../services/data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  standalone: true
})
export class ProfileComponent {
  private router = inject(Router);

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

  private loadUserFromLocalStorage(): void {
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

  navigateBack(): void {
    this.router.navigate(['/home']);
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }
}
