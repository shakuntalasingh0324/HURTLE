
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-owner-add-car',
  templateUrl: './owner-add-car.component.html',
  styleUrls: ['./owner-add-car.component.css']
})
export class OwnerAddCarComponent {

  carData = {
    carName: '',
    modelName: '',
    brandName: '',
    carType: '',
    engineType: '',
    sittingArrangement: '',
    transmission: '',
    rentalPrice: 0,
    available: true
  };

  selectedImage: File | null = null;
  imagePreview: string | null = null;
  errorMessage = '';
  saving = false;

  private addCarURL = environment.apiURL + '/cars/add';

  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  // Select and validate the uploaded car image
  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    // Validate image type
    const allowedTypes = ['image/jpeg', 'image/png'];

    if (!allowedTypes.includes(file.type)) {
      this.errorMessage = 'Please select a JPG or PNG image.';
      input.value = '';
      return;
    }

    // Validate image size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size must not exceed 5 MB.';
      input.value = '';
      return;
    }

    this.errorMessage = '';
    this.selectedImage = file;

    // Generate image preview
    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  // Remove the selected image
  removeImage(): void {

    this.selectedImage = null;
    this.imagePreview = null;

    const input = document.getElementById('carImage') as HTMLInputElement;

    if (input) {
      input.value = '';
    }
  }

  // Save car details and image in the database
  saveCar(): void {

    this.errorMessage = '';

    // Check whether an image is selected
    if (!this.selectedImage) {
      this.errorMessage = 'Please upload a car image.';
      return;
    }

    // Get the logged-in owner's ID
    const ownerId = sessionStorage.getItem('ownerId');

    if (!ownerId) {
      this.errorMessage = 'Owner session not found. Please login again.';
      return;
    }

    // Validate rental price
    if (this.carData.rentalPrice <= 0) {
      this.errorMessage = 'Please enter a valid rental price.';
      return;
    }

    // Create FormData to send car details and image together
    const formData = new FormData();

    formData.append('car', JSON.stringify(this.carData));
    formData.append('image', this.selectedImage);
    formData.append('ownerId', ownerId);

    this.saving = true;

    // Send the car details to the Spring MVC backend
    this.http.post(this.addCarURL, formData, {
      responseType: 'text'
    }).subscribe({

      next: (response) => {

        this.saving = false;

        alert('Car added successfully!');

        // Navigate back to Owner Dashboard
        this.router.navigate(['/owner-dashboard']);

      },

      error: (error) => {

        this.saving = false;

        console.error('Error adding car:', error);

        if (error.status === 0) {
          this.errorMessage = 'Unable to connect to the server.';
        } else if (error.status === 400) {
          this.errorMessage = 'Invalid car details. Please check your inputs.';
        } else {
          this.errorMessage = 'Failed to add car. Please try again.';
        }

      }

    });
  }

  // Navigate back to Owner Dashboard
  cancel(): void {
    this.router.navigate(['/owner-dashboard']);
  }

}
