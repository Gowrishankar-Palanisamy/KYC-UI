import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private dataService = inject(DataService);

  loginForm: FormGroup;

  errorMessage = signal<string>('');
  isLoading = signal<boolean>(false);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {

    if (!this.loginForm.valid) {
      this.errorMessage.set(
        'Please fill in all required fields correctly'
      );
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const { email, password } = this.loginForm.value;

    this.dataService.login(email, password)
      .subscribe({
        next: (user: any) => {

          localStorage.setItem(
            'currentUser',
            JSON.stringify(user)
          );

          console.log('Login successful', user);

          this.isLoading.set(false);

          this.router.navigate(['/home']);
        },

        error: (error) => {

          console.error('Login failed', error);

          this.isLoading.set(false);

          this.errorMessage.set(
            'Invalid Email or Password'
          );
        }
      });
  }

  navigateToRegistration(): void {
    this.router.navigate(['/registration']);
  }

  navigateToForgotPassword(): void {
    this.router.navigate(['/forgot-password']);
  }

  get emailControl() {
    return this.loginForm.get('email');
  }

  get passwordControl() {
    return this.loginForm.get('password');
  }
}