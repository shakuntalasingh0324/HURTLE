
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

type BackendDate = string | number[];

interface BookingApi {
  bookingId: number;
  customerId: number;
  carId: number;
  pickupDate: BackendDate;
  returnDate: BackendDate;
  rentalDays: number;
  pricePerDay: number | string;
  totalPrice: number | string;
  bookingStatus?: string;
  status?: string;
  createdAt?: BackendDate;
  pickupLocation?: string;
}

interface CarApi {
  carId: number;
  carName: string;
  imageContentType?: string;
}

interface Booking {
  bookingId: number;
  carId: number;
  carName: string;
  carImage: string;
  bookingDate: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  rentalDays: number;
  pricePerDay: number;
  status: string;
  amount: number;
}

@Component({
  selector: 'app-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css'],
  standalone: false
})
export class BookingsComponent implements OnInit {

  bookings: Booking[] = [];
  selectedBooking: Booking | null = null;

  loading = false;
  errorMessage = '';
  actionMessage = '';

  cancellingBookingId: number | null = null;

  private apiURL = environment.apiURL;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  // Display all bookings, including cancelled and completed bookings.
  get activeBookings(): Booking[] {
    return this.bookings;
  }

  // Load bookings belonging to the logged-in customer.
  loadBookings(): void {

    this.loading = true;
    this.errorMessage = '';
    this.actionMessage = '';

    const customerData = sessionStorage.getItem('customer');

    if (!customerData) {
      this.loading = false;
      this.errorMessage = 'Please log in to view your bookings.';
      return;
    }

    let customerId: number;

    try {
      const customer = JSON.parse(customerData);
      customerId = Number(customer.customerId);
    } catch {
      this.loading = false;
      this.errorMessage =
        'Unable to read customer details. Please log in again.';
      return;
    }

    if (!Number.isInteger(customerId) || customerId <= 0) {
      this.loading = false;
      this.errorMessage =
        'Invalid customer information. Please log in again.';
      return;
    }

    forkJoin({

      // Fetch customer bookings.
      bookings: this.http.get<BookingApi[]>(
        `${this.apiURL}/bookings/customer/${customerId}`
      ),

      // Fetch car details, including image content type.
      cars: this.http.get<CarApi[]>(
        `${this.apiURL}/cars`
      ).pipe(
        catchError(error => {
          console.error('Unable to load car details:', error);
          return of([] as CarApi[]);
        })
      )

    }).subscribe({

      next: (response) => {

        try {

          // Store complete car details using car ID.
          const carMap = new Map<number, CarApi>();

          response.cars.forEach(car => {
            carMap.set(car.carId, car);
          });

          // Convert backend booking data into frontend booking data.
          this.bookings = response.bookings.map(item => {

            const car = carMap.get(item.carId);

            const status = this.normalizeStatus(
              item.bookingStatus || item.status || 'PENDING'
            );

            // Request image only when the backend reports an image type.
            const carImage =
              car?.imageContentType &&
              car.imageContentType.startsWith('image/')
                ? `${this.apiURL}/cars/${item.carId}/image`
                : '';

            return {

              bookingId: item.bookingId,

              carId: item.carId,

              carName: car?.carName || `Car #${item.carId}`,

              carImage: carImage,

              bookingDate: this.formatDate(item.createdAt),

              pickupDate: this.formatDate(item.pickupDate),

              returnDate: this.formatDate(item.returnDate),

              pickupLocation: item.pickupLocation || 'Not provided',

              rentalDays: item.rentalDays,

              pricePerDay: Number(item.pricePerDay),

              status: status,

              amount: Number(item.totalPrice)

            };

          });

          // Display latest bookings first.
          this.bookings.sort(
            (a, b) => b.bookingId - a.bookingId
          );

          this.loading = false;

        } catch (error) {

          console.error('Error processing booking data:', error);

          this.errorMessage =
            'Unable to display your bookings. Please try again.';

          this.loading = false;
        }
      },

      error: (error) => {

        console.error('Unable to load bookings:', error);

        this.errorMessage =
          'Unable to load your bookings. Please try again.';

        this.loading = false;
      }

    });
  }

  // Convert backend date arrays or date strings into readable dates.
  formatDate(dateValue?: BackendDate): string {

    if (!dateValue) {
      return '—';
    }

    let year: number;
    let month: number;
    let day: number;

    if (Array.isArray(dateValue)) {

      if (dateValue.length < 3) {
        return '—';
      }

      [year, month, day] = dateValue;

    } else {

      const datePart = dateValue.substring(0, 10);
      const parts = datePart.split('-');

      if (
        parts.length !== 3 ||
        !parts.every(part => /^\d+$/.test(part))
      ) {
        return dateValue;
      }

      year = Number(parts[0]);
      month = Number(parts[1]);
      day = Number(parts[2]);
    }

    if (
      !year ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31
    ) {
      return '—';
    }

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // Convert backend status into readable labels.
  normalizeStatus(status: string): string {

    const normalized = status.trim().toUpperCase();

    switch (normalized) {

      case 'PENDING':
        return 'Pending';

      case 'CONFIRMED':
        return 'Confirmed';

      case 'CANCELLED':
        return 'Cancelled';

      case 'COMPLETED':
        return 'Completed';

      case 'ONGOING':
        return 'Ongoing';

      default:
        return normalized;
    }
  }

  // Only pending bookings can be cancelled.
  canCancel(booking: Booking): boolean {
    return booking.status === 'Pending';
  }

  // Open booking details.
  viewDetails(booking: Booking): void {
    this.selectedBooking = booking;
  }

  // Close booking details.
  closeDetails(): void {
    this.selectedBooking = null;
  }

  // Cancel booking through the backend.
  cancelBooking(booking: Booking): void {

    if (!this.canCancel(booking)) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel booking ${booking.bookingId}?`
    );

    if (!confirmed) {
      return;
    }

    this.cancellingBookingId = booking.bookingId;
    this.actionMessage = '';

    this.http.put(
      `${this.apiURL}/bookings/cancel/${booking.bookingId}`,
      null
    ).subscribe({

      next: () => {

        booking.status = 'Cancelled';

        this.actionMessage =
          `Booking ${booking.bookingId} has been cancelled successfully.`;

        this.cancellingBookingId = null;
      },

      error: (error) => {

        console.error('Booking cancellation failed:', error);

        this.actionMessage =
          error.error?.message ||
          'Unable to cancel this booking. Please try again.';

        this.cancellingBookingId = null;
      }

    });
  }

  // Hide the image if it cannot be loaded.
  onImageError(event: Event): void {

    const image = event.target as HTMLImageElement;

    image.onerror = null;
    image.style.display = 'none';
  }

}
