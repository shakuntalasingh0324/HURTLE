
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  standalone: false
})
export class HomeComponent {

  // Pickup and destination entered by the customer
  pickupLocation: string = '';
  destination: string = '';

  // Default selected car type
  selectedCarType: string = 'Sedan';

  constructor(private router: Router) {}

  // Search cars based on the customer's selections
  searchCars(): void {

    // Validate pickup location
    if (!this.pickupLocation.trim()) {
      alert('Please enter your pickup location.');
      return;
    }

    // Validate destination
    if (!this.destination.trim()) {
      alert('Please enter your destination.');
      return;
    }

    // Navigate to Cars page with search criteria
    this.router.navigate(['/cars'], {
      queryParams: {
        pickup: this.pickupLocation.trim(),
        destination: this.destination.trim(),
        type: this.selectedCarType
      }
    });
  }
}
