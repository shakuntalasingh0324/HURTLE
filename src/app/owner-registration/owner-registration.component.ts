
import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { environment } from '../../environments/environment';

@Component({
    selector: 'app-owner-registration',
    templateUrl: './owner-registration.component.html',
    styleUrls: ['./owner-registration.component.css']
})
export class OwnerRegistrationComponent {

    loading = false;
    errorMessage = '';

    private registerURL = environment.apiURL + '/owners/register';

    constructor(
        private http: HttpClient,
        private router: Router
    ) {}

    registerOwner(form: NgForm): void {

        this.errorMessage = '';

        if (form.invalid) {
            return;
        }

        if (form.value.password !== form.value.confirmPassword) {
            this.errorMessage = 'Passwords do not match.';
            return;
        }

        const ownerData = {
            ownerName: form.value.ownerName,
            phoneNumber: form.value.phoneNumber,
            email: form.value.email || null,
            password: form.value.password
        };

        this.loading = true;

        this.http.post(
            this.registerURL,
            ownerData,
            { responseType: 'text' }
        ).subscribe({

            next: (response) => {

                this.loading = false;

                alert('Owner registered successfully! Please login.');

                this.router.navigate(['/owner-login']);

            },

            error: (error) => {

                this.loading = false;

                if (error.status === 409) {
                    this.errorMessage = 'This phone number is already registered.';
                } else {
                    this.errorMessage = 'Registration failed. Please try again.';
                }

            }

        });

    }

}
