import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule]
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);

  forgotPasswordForm: FormGroup;
  errorMessage = signal<string>('');
  successMessage = signal<string>('');
  isLoading = signal<boolean>(false);

  constructor() {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const { email } = this.forgotPasswordForm.value;

      // Simulate sending password reset email
      setTimeout(() => {
        console.log('Password reset email sent to:', email);
        this.successMessage.set('Password reset instructions have been sent to your email address.');
        this.isLoading.set(false);
        
        // Reset form
        this.forgotPasswordForm.reset();
        
        // Navigate back to login after 3 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      }, 1000);
    } else {
      this.errorMessage.set('Please enter a valid email address');
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  get emailControl() {
    return this.forgotPasswordForm.get('email');
  }
}
