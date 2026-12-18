
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { environment } from 'src/environments/environment';

interface Customer {
    customerId: number;
    firstName: string;
    lastName: string;
    mobileNumber: string;
	email: string;
    state: string;
    role: number;
}

@Component({
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.css'],
    standalone: false
})
export class ProfileComponent implements OnInit {

    // Customer details displayed on the profile page
    profile: Customer = {
        customerId: 0,
        firstName: '',
        lastName: '',
        mobileNumber: '',
		email: '',
        state: '',
        role: 0
    };

    // Original details for Cancel functionality
    originalProfile: Customer = { ...this.profile };

    isEditing: boolean = false;
    isLoading: boolean = false;

    message: string = '';

    private apiURL =
        environment.apiURL + '/customers';

    constructor(
        private http: HttpClient,
        private router: Router
    ) {}

    // Load profile automatically when page opens
    ngOnInit(): void {
        this.getCustomerProfile();
    }

    // Fetch logged-in customer's details
    getCustomerProfile(): void {

        const storedCustomer =
            sessionStorage.getItem('customer');

        if (!storedCustomer) {
            this.message = 'Please login to view your profile.';
            this.router.navigate(['/login']);
            return;
        }

        let loggedInCustomer: any;

        try {
            loggedInCustomer = JSON.parse(storedCustomer);
        } catch (error) {
            sessionStorage.removeItem('customer');
            this.router.navigate(['/login']);
            return;
        }

        const customerId = loggedInCustomer.customerId;

        if (!customerId) {
            this.message = 'Customer information not found.';
            this.router.navigate(['/login']);
            return;
        }

        this.isLoading = true;
        this.message = '';

        this.http.get<Customer>(
            `${this.apiURL}/profile/${customerId}`
        ).subscribe({

            next: (response) => {

                this.profile = response;

                // Keep original data
                this.originalProfile = { ...response };

                this.isLoading = false;

            },

            error: (error) => {

                this.isLoading = false;

                this.message =
                    'Unable to load profile details. Please try again.';

                console.error('Profile loading error:', error);

            }

        });
    }

    // Enable profile editing
    editProfile(): void {

        this.originalProfile = { ...this.profile };

        this.isEditing = true;
        this.message = '';

    }

    // Cancel editing
    cancelEdit(): void {

        this.profile = { ...this.originalProfile };

        this.isEditing = false;
        this.message = '';

    }

    // Save updated details into MySQL
    saveProfile(profileForm?: NgForm): void {

        if (!this.isEditing) {
            return;
        }

        // Check HTML form validation
        if (profileForm && profileForm.invalid) {
            profileForm.control.markAllAsTouched();
            this.message = 'Please enter valid details.';
            return;
        }

        // Additional validation
        if (
            !this.profile.firstName.trim() ||
            !this.profile.lastName.trim() ||
            !this.profile.mobileNumber.trim() ||
			!this.profile.email.trim()||
            !this.profile.state.trim()
        ) {
            this.message = 'Please fill in all fields.';
            return;
        }

        if (!/^[A-Za-z ]+$/.test(this.profile.firstName.trim()) ||
            !/^[A-Za-z ]+$/.test(this.profile.lastName.trim())) {
            this.message = 'Please enter valid first and last names.';
            return;
        }

        if (!/^[0-9]{10}$/.test(this.profile.mobileNumber.trim())) {
            this.message = 'Enter a valid 10-digit mobile number.';
            return;
        }
		
		// Validate email format
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.profile.email.trim())) {
		    this.message = 'Please enter a valid email address.';
		    return;
		}

        const customerId = this.profile.customerId;

        if (!customerId) {
            this.message = 'Customer ID not found.';
            return;
        }

        // Send only editable fields to backend
		const updatedCustomer = {
		    firstName: this.profile.firstName.trim(),
		    lastName: this.profile.lastName.trim(),
		    mobileNumber: this.profile.mobileNumber.trim(),
		    email: this.profile.email.trim(),
		    state: this.profile.state.trim()
		};
		
        this.isLoading = true;
        this.message = '';

        this.http.put(
            `${this.apiURL}/profile/${customerId}`,
            updatedCustomer,
            { responseType: 'text' }
        ).subscribe({

            next: (response) => {

                this.isLoading = false;
                this.isEditing = false;

                this.message = 'Profile updated successfully!';

                // Refresh details from database
                this.getCustomerProfile();
            },

            error: (error) => {

                this.isLoading = false;

				if (error.status === 409) {
				    this.message = error.error ||
				        'Mobile number or email already registered.';
				} else if (error.status === 400) {
                    this.message =
                        error.error || 'Invalid profile details.';
                } else {
                    this.message =
                        'Unable to update profile. Please try again.';
                }

                console.error('Profile update error:', error);

            }

        });

    }
    // Logout method (separate from saveProfile)
    logout(): void {
        sessionStorage.removeItem('customer');
        this.router.navigate(['/login']);
    }
}
