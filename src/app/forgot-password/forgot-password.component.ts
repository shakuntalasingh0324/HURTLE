
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
  standalone: false
})
export class ForgotPasswordComponent {

  // Controls which screen is displayed
  step: 'mobile' | 'otp' | 'reset' = 'mobile';

  mobileNumber = '';
  otp = '';

  newPassword = '';
  confirmPassword = '';

  message = '';
  errorMessage = '';

  loading = false;
  showPassword = false;
  showConfirmPassword = false;

  constructor(private router: Router) {}

  // Screen 1: Send OTP (UI preview)
  sendOtp() {

    this.message = '';
    this.errorMessage = '';

    if (!/^[0-9]{10}$/.test(this.mobileNumber)) {
      this.errorMessage = 'Please enter a valid 10-digit mobile number.';
      return;
    }

    this.step = 'otp';
    this.message = 'OTP sent successfully to your registered mobile number.';
  }

  // Screen 2: Verify OTP (UI preview)
  verifyOtp() {

    this.message = '';
    this.errorMessage = '';

    if (!/^[0-9]{6}$/.test(this.otp)) {
      this.errorMessage = 'Please enter a valid 6-digit OTP.';
      return;
    }

    this.step = 'reset';
    this.message = 'Your mobile number has been verified successfully.';
  }

  // Screen 3: Reset Password (UI preview)
  resetPassword() {

    this.message = '';
    this.errorMessage = '';

    if (this.newPassword.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.message = 'Password reset successfully! You can now log in.';
  }

  // Resend OTP
  resendOtp() {
    this.otp = '';
    this.message = 'Enter your mobile number to request a new OTP.';
    this.errorMessage = '';
    this.step = 'mobile';
  }

  // Return to login
  goToLogin() {
    this.router.navigate(['/login']);
  }

  // Navigate to previous screen
  goBack() {

    this.message = '';
    this.errorMessage = '';

    if (this.step === 'otp') {
      this.step = 'mobile';
    } else if (this.step === 'reset') {
      this.step = 'otp';
    }
  }
}
