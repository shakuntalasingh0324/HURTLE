
import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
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
  imagePath: string;
}

interface Customer {
  customerId: number;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  state: string;
  role: number;
}

@Component({
  selector: 'app-cars',
  templateUrl: './cars.component.html',
  styleUrls: ['./cars.component.css'],
  standalone: false
})
export class CarsComponent implements OnInit {

  cars: Car[] = [];
  selectedCar: Car | null = null;

  searchText = '';
  selectedType = 'All';

  loading = false;
  errorMessage = '';

  carTypes = ['All', 'Sedan', 'SUV', 'Hatchback', 'Luxury'];

  // Booking popup properties
  showBookingPopup = false;
  pickupDate = '';
  returnDate = '';
  pickupLocation = '';
  destinationLocation = '';

  bookingLoading = false;
  bookingError = '';
  bookingSuccess = '';

  private bookingURL = environment.apiURL + '/bookings/create';

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Get pickup and destination locations from Home page
    this.route.queryParamMap.subscribe(params => {
      this.pickupLocation = params.get('pickup') || '';
      this.destinationLocation = params.get('destination') || '';
    });

    this.loadCars();
  }

  // Load all cars and their images
  loadCars(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<Car[]>(`${environment.apiURL}/cars`).subscribe({
      next: (response) => {
        this.cars = response.map(car => ({
          ...car,
          imagePath: car.imageContentType
            ? `${environment.apiURL}/cars/${car.carId}/image`
            : this.getCarImage(car.carId)
        }));

        // Select the first available car when the page loads
        this.selectedCar = this.filteredCars[0] || null;

        this.loading = false;
      },
      error: (error) => {
        console.error('Unable to load cars:', error);
        this.errorMessage = 'Unable to load cars. Please try again.';
        this.loading = false;
      }
    });
  }

  // Local images for older cars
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

  // Handle image errors separately for each car
  onImageError(event: Event, car: Car): void {
    const image = event.target as HTMLImageElement;
    const currentCarId = String(car.carId);

    // Reset the fallback state when this image element displays another car
    if (image.dataset['carId'] !== currentCarId) {
      image.dataset['carId'] = currentCarId;
      delete image.dataset['fallbackAttempted'];
    }

    // If the fallback image also fails, remove the broken source
    if (image.dataset['fallbackAttempted'] === 'true') {
      image.removeAttribute('src');
      return;
    }

    const fallbackImage = this.getCarImage(car.carId);
    const isBackendImage = image.src.includes(
      `/cars/${car.carId}/image`
    );

    // Try the local image if the backend image fails
    if (isBackendImage && fallbackImage) {
      image.dataset['fallbackAttempted'] = 'true';
      image.src = fallbackImage;
      return;
    }

    // No usable image is available
    image.removeAttribute('src');
  }

  // Search and filter cars
  get filteredCars(): Car[] {
    const term = this.searchText.trim().toLowerCase();

    return this.cars.filter(car => {
      const matchesSearch =
        !term ||
        car.carName.toLowerCase().includes(term) ||
        car.modelName.toLowerCase().includes(term) ||
        car.brandName.toLowerCase().includes(term) ||
        car.carType.toLowerCase().includes(term);

      const matchesType =
        this.selectedType === 'All' ||
        car.carType === this.selectedType;

      return matchesSearch && matchesType && car.available;
    });
  }

  // Select a car to display its details
  viewDetails(car: Car): void {
    this.selectedCar = car;
  }

  // Update selection when search or filter changes
  updateSelection(): void {
    const visibleCars = this.filteredCars;

    if (!visibleCars.length) {
      this.selectedCar = null;
      return;
    }

    const stillVisible = visibleCars.some(
      car => car.carId === this.selectedCar?.carId
    );

    if (!stillVisible) {
      this.selectedCar = visibleCars[0];
    }
  }

  // Close car details
  closeDetails(): void {
    this.selectedCar = null;
  }

  // Today's date in YYYY-MM-DD format
  get todayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Minimum return date
  get minimumReturnDate(): string {
    if (!this.pickupDate) {
      return this.todayDate;
    }

    return this.addOneDay(this.pickupDate);
  }

  private addOneDay(dateValue: string): string {
    const [year, month, day] = dateValue.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    date.setDate(date.getDate() + 1);

    const newYear = date.getFullYear();
    const newMonth = String(date.getMonth() + 1).padStart(2, '0');
    const newDay = String(date.getDate()).padStart(2, '0');

    return `${newYear}-${newMonth}-${newDay}`;
  }

  // Calculate rental days
  get rentalDays(): number {
    if (!this.pickupDate || !this.returnDate) {
      return 0;
    }

    const [py, pm, pd] = this.pickupDate.split('-').map(Number);
    const [ry, rm, rd] = this.returnDate.split('-').map(Number);

    const pickup = Date.UTC(py, pm - 1, pd);
    const returning = Date.UTC(ry, rm - 1, rd);

    const difference = (returning - pickup) / 86400000;

    return Number.isInteger(difference) && difference > 0
      ? difference
      : 0;
  }

  // Calculate estimated total price
  get estimatedTotal(): number {
    if (!this.selectedCar || this.rentalDays === 0) {
      return 0;
    }

    return this.rentalDays * this.selectedCar.rentalPrice;
  }

  // Open booking popup
  openBookingPopup(): void {
    if (!this.selectedCar) {
      return;
    }

    this.pickupDate = this.todayDate;
    this.returnDate = this.addOneDay(this.todayDate);
    this.bookingError = '';
    this.bookingSuccess = '';
    this.showBookingPopup = true;
  }

  // Update return date when pickup date changes
  onPickupDateChange(): void {
    if (
      this.returnDate &&
      this.returnDate <= this.pickupDate
    ) {
      this.returnDate = this.addOneDay(this.pickupDate);
    }
  }

  // Close booking popup
  closeBookingPopup(): void {
    if (this.bookingLoading) {
      return;
    }

    this.showBookingPopup = false;
    this.bookingError = '';
    this.bookingSuccess = '';
  }

  // Submit booking to backend
  confirmBooking(): void {
    if (!this.selectedCar || this.bookingLoading) {
      return;
    }

    this.bookingError = '';
    this.bookingSuccess = '';

    // Validate dates
    if (
      !this.pickupDate ||
      !this.returnDate ||
      this.pickupDate < this.todayDate ||
      this.returnDate <= this.pickupDate
    ) {
      this.bookingError = 'Please select valid pickup and return dates.';
      return;
    }

    // Get logged-in customer
    const customerData = sessionStorage.getItem('customer');

    if (!customerData) {
      this.bookingError = 'Please log in before booking a car.';
      this.router.navigate(['/login']);
      return;
    }

    let customer: Customer;

    try {
      customer = JSON.parse(customerData) as Customer;
    } catch (error) {
      this.bookingError = 'Customer session is invalid. Please log in again.';
      this.router.navigate(['/login']);
      return;
    }

    const customerId = Number(customer.customerId);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      this.bookingError = 'Customer information is invalid. Please log in again.';
      this.router.navigate(['/login']);
      return;
    }

    // Booking parameters
    const params = new HttpParams()
      .set('customerId', customerId.toString())
      .set('carId', this.selectedCar.carId.toString())
      .set('pickupDate', this.pickupDate)
      .set('returnDate', this.returnDate)
      .set('pickupLocation', this.pickupLocation)
      .set('destinationLocation', this.destinationLocation);

    this.bookingLoading = true;

    this.http.post<any>(this.bookingURL, null, { params }).subscribe({
      next: (response) => {
        this.bookingLoading = false;
        console.log('Booking response:', response);

        this.bookingSuccess =
          'Your booking request has been submitted successfully! Your booking status is PENDING.';
      },
      error: (error) => {
        this.bookingLoading = false;
        console.error('Booking error:', error);

        if (error.status === 400) {
          this.bookingError =
            error.error?.message ||
            'Unable to create booking. Please check your selected dates and car availability.';
        } else if (error.status === 401 || error.status === 403) {
          this.bookingError =
            'Your session is not authorized. Please log in again.';
        } else {
          this.bookingError =
            error.error?.message ||
            'Booking failed. Please try again.';
        }
      }
    });
  }
}
