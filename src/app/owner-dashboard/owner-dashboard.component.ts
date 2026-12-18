import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

interface Car {
  carId: number;
  carName: string;
  modelName: string;
  brandName: string;
  carType: string;
  engineType: string;
  sittingArrangement: string;
  transmission: string;
  rentalPrice: number;
  available: boolean;
  imageContentType: string | null;
  imageUrl: string;
}

interface Booking {
  bookingId: number;
  customerId: number;
  carId: number;
  customerName: string;
  carName: string;
  brandName: string;
  pickupDate: number[];
  returnDate: number[];
  rentalDays: number;
  pricePerDay: number;
  totalPrice: number;
  bookingStatus: string;
  createdAt: number[];
  pickupLocation: string;
  destinationLocation: string;
}

@Component({
  selector: 'app-owner-dashboard',
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.css']
})
export class OwnerDashboardComponent implements OnInit {

  // Cars
  cars: Car[] = [];
  loadingCars = false;
  errorMessage = '';

  // Remove car
  selectedCarId: number | null = null;
  removingCar = false;
  removeCarMessage = '';

  // Bookings
  bookings: Booking[] = [];
  loadingBookings = false;
  bookingErrorMessage = '';
  bookingActionMessage = '';

  private carsURL = environment.apiURL + '/owners';
  private bookingsURL = environment.apiURL + '/bookings';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOwnerCars();
    this.loadOwnerBookings();
  }

  // Load cars belonging to the logged-in owner
  loadOwnerCars(): void {
    const ownerId = sessionStorage.getItem('ownerId');

    if (!ownerId) {
      this.router.navigate(['/owner-login']);
      return;
    }

    this.loadingCars = true;
    this.errorMessage = '';

    this.http.get<Car[]>(`${this.carsURL}/${ownerId}/cars`)
      .subscribe({
        next: (response) => {
          console.log(
            'Owner cars response:',
            JSON.stringify(response, null, 2)
          );

          this.cars = response.map(car => ({
            ...car,
            imageUrl: car.imageContentType
              ? `${environment.apiURL}/cars/${car.carId}/image`
              : this.getCarImage(car.carId)
          }));

          this.loadingCars = false;
        },
        error: (error) => {
          console.error('Error loading owner cars:', error);
          this.errorMessage = 'Unable to load your cars. Please try again.';
          this.loadingCars = false;
        }
      });
  }

  // Local fallback images for older cars
  getCarImage(carId: number): string {
    const images: { [key: number]: string } = {
      1: 'assets/cars/swift-dzire.jpg',
      2: 'assets/cars/xuv700.jpg',
      3: 'assets/cars/hyundai-i20.jpg',
      4: 'assets/cars/hyundai-creta.jpg',
      5: 'assets/cars/honda-city.jpg',
      6: 'assets/cars/bmw-3-series.jpg'
    };

    return images[carId] || '';
  }

  // If backend image fails, try the local fallback image
  onCarImageError(event: Event, car: Car): void {
    const image = event.target as HTMLImageElement;

    if (image.dataset['fallbackAttempted'] === 'true') {
      image.style.display = 'none';
      return;
    }

    const fallbackImage = this.getCarImage(car.carId);

    if (fallbackImage) {
      image.dataset['fallbackAttempted'] = 'true';
      image.src = fallbackImage;
    } else {
      image.style.display = 'none';
    }
  }

  // Load bookings for the logged-in owner
  loadOwnerBookings(): void {
    const ownerId = sessionStorage.getItem('ownerId');

    if (!ownerId) {
      this.router.navigate(['/owner-login']);
      return;
    }

    this.loadingBookings = true;
    this.bookingErrorMessage = '';

    this.http.get<Booking[]>(`${this.bookingsURL}/owner/${ownerId}`)
      .subscribe({
        next: (response) => {
          this.bookings = response;
          this.loadingBookings = false;
        },
        error: (error) => {
          console.error('Error loading owner bookings:', error);
          this.bookingErrorMessage =
            'Unable to load booking requests. Please try again.';
          this.loadingBookings = false;
        }
      });
  }

  // Count available cars
  getAvailableCarsCount(): number {
    return this.cars.filter(car => car.available).length;
  }

  // Count bookings waiting for owner approval
  getPendingBookingsCount(): number {
    return this.bookings.filter(
      booking => booking.bookingStatus === 'PENDING'
    ).length;
  }

  // Calculate total earnings from completed bookings
  getTotalEarnings(): number {
    return this.bookings
      .filter(booking => booking.bookingStatus === 'COMPLETED')
      .reduce((total, booking) => total + booking.totalPrice, 0);
  }

  // Owner confirms a booking
  confirmBooking(bookingId: number): void {
    const ownerId = sessionStorage.getItem('ownerId');

    if (!ownerId) {
      this.router.navigate(['/owner-login']);
      return;
    }

    this.bookingActionMessage = '';
    this.bookingErrorMessage = '';

    const url =
      `${this.bookingsURL}/owner/confirm/${bookingId}?ownerId=${ownerId}`;

    this.http.put(url, {}, { responseType: 'text' })
      .subscribe({
        next: (response) => {
          this.bookingActionMessage = response;
          this.loadOwnerBookings();
        },
        error: (error) => {
          console.error('Error confirming booking:', error);
          this.bookingErrorMessage =
            error.error || 'Unable to confirm booking.';
        }
      });
  }

  // Owner rejects a booking
  rejectBooking(bookingId: number): void {
    const ownerId = sessionStorage.getItem('ownerId');

    if (!ownerId) {
      this.router.navigate(['/owner-login']);
      return;
    }

    this.bookingActionMessage = '';
    this.bookingErrorMessage = '';

    const url =
      `${this.bookingsURL}/owner/reject/${bookingId}?ownerId=${ownerId}`;

    this.http.put(url, {}, { responseType: 'text' })
      .subscribe({
        next: (response) => {
          this.bookingActionMessage = response;
          this.loadOwnerBookings();
        },
        error: (error) => {
          console.error('Error rejecting booking:', error);
          this.bookingErrorMessage =
            error.error || 'Unable to reject booking.';
        }
      });
  }

  // Format date received as [year, month, day]
  formatDate(date: number[]): string {
    if (!date || date.length < 3) {
      return '';
    }

    return new Date(
      date[0],
      date[1] - 1,
      date[2]
    ).toLocaleDateString('en-IN');
  }

  // Owner logout
  logoutOwner(): void {
    sessionStorage.removeItem('ownerId');
    sessionStorage.removeItem('ownerName');
    sessionStorage.removeItem('ownerPhone');

    this.router.navigate(['/login']);
  }

  // Show or hide the three-dot menu
  toggleCarMenu(carId: number): void {
    this.selectedCarId =
      this.selectedCarId === carId ? null : carId;
  }

  // Remove car after confirmation
  removeCar(carId: number): void {
    const ownerId = sessionStorage.getItem('ownerId');

    if (!ownerId) {
      this.router.navigate(['/owner-login']);
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to remove this car?'
    );

    if (!confirmed) {
      return;
    }

    this.removingCar = true;
    this.removeCarMessage = '';

    const url =
      `${environment.apiURL}/cars/remove/${carId}?ownerId=${ownerId}`;

    this.http.delete(url, { responseType: 'text' })
      .subscribe({
        next: (response) => {
          this.cars = this.cars.filter(
            car => car.carId !== carId
          );

          this.selectedCarId = null;
          this.removingCar = false;
          this.removeCarMessage = response;
        },
        error: (error) => {
          console.error('Error removing car:', error);
          this.removingCar = false;
          this.removeCarMessage =
            error.error ||
            'Unable to remove this car. Please try again.';
        }
      });
  }
}
