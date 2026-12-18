import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface Customer {
  customerId: number;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  state: string;
  role: number;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: false
})
export class LoginComponent {

  loginError = '';
  isLoading = false;

  loginData = {
    username: '',
    password: ''
  };

  private apiURL = environment.apiURL + '/customers/login';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  onSubmit(loginForm: NgForm): void {

    if (loginForm.invalid) {
      loginForm.control.markAllAsTouched();
      return;
    }

    const loginData = {
      username: this.loginData.username,
      password: this.loginData.password
    };

    this.loginError = '';
    this.isLoading = true;

    this.http.post<Customer>(this.apiURL, loginData).subscribe({

      next: (response: Customer) => {

        this.isLoading = false;

        // Store the logged-in customer's details temporarily
        sessionStorage.setItem('customer', JSON.stringify(response));

        this.router.navigate(['/home']);
      },

      error: (error) => {

        this.isLoading = false;

        if (error.status === 401) {
          this.loginError = 'Invalid mobile number or password.';
        } else {
          this.loginError = 'Unable to connect to the server. Please try again.';
        }

        console.error('Login error:', error);
      }

    });
  }
}
