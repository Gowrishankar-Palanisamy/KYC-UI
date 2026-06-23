import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegistrationComponent {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private dataService = inject(DataService);

  registrationForm: FormGroup;

  errorMessage = signal<string>('');
  successMessage = signal<string>('');
  isLoading = signal<boolean>(false);

  constructor() {
    this.registrationForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      pan: ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]$/)]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  onSubmit(): void {

    if (!this.registrationForm.valid) {
      this.errorMessage.set(
        'Please fill in all required fields correctly'
      );
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const payload = {
      name: this.registrationForm.value.fullName,
      email: this.registrationForm.value.email,
      phone: this.registrationForm.value.phone,
      password: this.registrationForm.value.password,

      accountNumber: '',
      panNumber: this.registrationForm.value.pan,
      memberSince: new Date().getFullYear().toString()
    };

    this.dataService.register(payload).subscribe({
      next: (response: any) => {
        console.log(response.message);
        this.navigateToLogin();
      },
      error: (error) => {
        console.error(error);
      }
    });
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  get fullNameControl() {
    return this.registrationForm.get('fullName');
  }

  get emailControl() {
    return this.registrationForm.get('email');
  }

  get passwordControl() {
    return this.registrationForm.get('password');
  }

  get confirmPasswordControl() {
    return this.registrationForm.get('confirmPassword');
  }

  get phoneControl() {
    return this.registrationForm.get('phone');
  }

  get panControl() {
    return this.registrationForm.get('pan');
  }

  get acceptTermsControl() {
    return this.registrationForm.get('acceptTerms');
  }

  onPanInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const upperValue = input.value.toUpperCase();
    this.registrationForm.patchValue({ pan: upperValue });
  }
}