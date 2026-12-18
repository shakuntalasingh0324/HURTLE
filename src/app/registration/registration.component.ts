
import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css'],
  standalone: false
})
export class RegistrationComponent {

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  registerCustomer(form: NgForm): void {

    // Check required fields and form validity
    if (form.invalid) {
      alert('Please enter all details correctly.');
      return;
    }

    // Check password confirmation
    if (form.value.password !== form.value.confirmPassword) {
      alert('Password and Confirm Password do not match.');
      return;
    }

    // Prepare customer data for the backend
    const customer = {
      firstName: form.value.firstName,
      lastName: form.value.lastName,
      mobileNumber: form.value.mobileNumber,
      email: form.value.email.trim(),
      password: form.value.password,
      state: form.value.state
    };

    console.log('Customer registration data:', {
      ...customer,
      password: '[HIDDEN]'
    });

    // Send registration request to Spring MVC backend
    this.http.post(
      `${environment.apiURL}/customers/register`,
      customer,
      { responseType: 'text' }
    ).subscribe({

      next: response => {
        console.log('Backend response:', response);
        this.router.navigate(['/registration-success']);
      },

      error: error => {
        console.error('Backend error:', error);

        if (error.status === 409) {

          if (String(error.error).toLowerCase().includes('email')) {
            alert('This email address is already registered.');
          } else {
            alert('This mobile number is already registered.');
          }

        } else if (error.status === 400) {
          alert('Please enter a valid email address.');
        } else {
          alert('Registration failed. Please try again.');
        }
      }

    });
  }
}
