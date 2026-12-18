
import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-owner-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './owner-login.component.html',
  styleUrls: ['./owner-login.component.css']
})
export class OwnerLoginComponent {

  loginData = {
    phoneNumber: '',
    password: ''
  };

  errorMessage = '';
  loading = false;

  private loginURL = environment.apiURL + '/owners/login';

  constructor(
    private http: HttpClient,
    private router: Router
  ) { }

  loginOwner() {

    this.errorMessage = '';

    if (!this.loginData.phoneNumber || !this.loginData.password) {
      this.errorMessage = 'Please enter phone number and password.';
      return;
    }

    this.loading = true;

    this.http.post<any>(this.loginURL, this.loginData).subscribe({

      next: (response) => {

        sessionStorage.setItem('ownerId', response.ownerId.toString());
        sessionStorage.setItem('ownerName', response.ownerName);
        sessionStorage.setItem('ownerPhone', response.phoneNumber);

        this.loading = false;

        this.router.navigate(['/owner-dashboard']);
      },

      error: (error) => {

        this.loading = false;

        if (error.status === 401) {
          this.errorMessage = 'Invalid phone number or password.';
        } else {
          this.errorMessage = 'Unable to login. Please try again.';
        }

      }

    });

  }

}
