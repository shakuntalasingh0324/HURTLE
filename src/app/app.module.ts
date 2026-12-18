import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { RegistrationSuccessComponent } from './registration-success/registration-success.component';
import { RegistrationComponent } from './registration/registration.component';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { ProfileComponent } from './profile/profile.component';
import { CarsComponent } from './cars/cars.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { BookingsComponent } from './my-bookings/my-bookings.component';
import { OwnerDashboardComponent } from './owner-dashboard/owner-dashboard.component';
import { OwnerAddCarComponent } from './owner-add-car/owner-add-car.component';
import { OwnerRegistrationComponent } from './owner-registration/owner-registration.component';

@NgModule({
  declarations: [
    AppComponent,
    RegistrationSuccessComponent,
    RegistrationComponent,
    LoginComponent,
    HomeComponent,
    ProfileComponent,
    CarsComponent,
    ForgotPasswordComponent,
    BookingsComponent,
    OwnerDashboardComponent,
	OwnerAddCarComponent,
	OwnerRegistrationComponent
  ],

  imports: [
    BrowserModule,
	RouterModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule
  ],

  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
