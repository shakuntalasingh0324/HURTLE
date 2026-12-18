
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { RegistrationComponent } from './registration/registration.component';
import { RegistrationSuccessComponent } from './registration-success/registration-success.component';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { ProfileComponent } from './profile/profile.component';
import { CarsComponent } from './cars/cars.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { BookingsComponent } from './my-bookings/my-bookings.component';
import { OwnerDashboardComponent } from './owner-dashboard/owner-dashboard.component';
import { OwnerLoginComponent } from './owner-login/owner-login.component';
import { OwnerAddCarComponent } from './owner-add-car/owner-add-car.component';
import { OwnerRegistrationComponent } from './owner-registration/owner-registration.component';

const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'registration', component: RegistrationComponent },
    { path: 'registration-success', component: RegistrationSuccessComponent },
    { path: 'home', component: HomeComponent },
    { path: 'profile', component: ProfileComponent },
    { path: 'cars', component: CarsComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
    { path: 'my-bookings', component: BookingsComponent },
    { path: 'owner-login', component: OwnerLoginComponent },
    { path: 'owner-dashboard', component: OwnerDashboardComponent },
	{path: 'owner-add-car', component: OwnerAddCarComponent},
	{path: 'owner-registration',component: OwnerRegistrationComponent}
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class AppRoutingModule {}
