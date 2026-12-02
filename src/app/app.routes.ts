import { Routes } from '@angular/router';
import { FormRegisterComponent } from './pages/form-register/form-register.component';
import { EmployeeListComponent } from './pages/employee-list/employee-list.component';
import { FormLoginComponent } from './pages/form-login/form-login.component';
import { AdminPageComponent } from './pages/admin-page.component/admin-page.component';
import { authGuard } from './guards/auth.guard';
import { StaffPageComponent } from './pages/staff-page.component/staff-page.component';
import { AboutComponent } from './pages/about.component/about.component';
import { OrderComponent } from './pages/order.component/order.component';

export const routes: Routes = [
  { path: 'register', component: FormRegisterComponent },
  { path: 'login', component: FormLoginComponent },

  {
    path: 'admin',
    component: AdminPageComponent,
    canActivate: [authGuard],
    children: [

      { path: 'employee', component: EmployeeListComponent, canActivate: [authGuard] },
      { path: 'register/:nik', component: FormRegisterComponent, canActivate: [authGuard] },
      { path: 'profile/:nik', component: FormRegisterComponent, canActivate: [authGuard] },
      { path: 'about', component: AboutComponent, canActivate: [authGuard] },
      { path: 'order', component: OrderComponent, canActivate: [authGuard] },

    ]
  },
  {
    path: 'staff',
    component: StaffPageComponent,
    canActivate: [authGuard],
    children: [
    { path: 'employee', component: EmployeeListComponent, canActivate: [authGuard] },
    { path: 'register/:nik', component: FormRegisterComponent, canActivate: [authGuard] },
    { path: 'profile/:nik', component: FormRegisterComponent, canActivate: [authGuard] },
    { path: 'about', component: AboutComponent, canActivate: [authGuard] },
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];
























