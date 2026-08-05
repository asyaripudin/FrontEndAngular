import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from "@angular/router";
import { Router } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { EmployeeListService } from '../../services/services/employee-list-service';

@Component({
  selector: 'app-staff-page.component',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterOutlet
  ],
  templateUrl: './staff-page.component.html',
  styleUrls: ['./staff-page.component.scss'],
})
export class StaffPageComponent {
  pageTitle = 'Welcome to Staff Page';
  employees : any[] = [];
  nik: string | null = '';
  constructor(public router: Router, private  employeeService: EmployeeListService) {}
  ngOnInit() {
    this.nik = localStorage.getItem('nik');
    console.log('NIK =', this.nik);

    if(this.nik){
      this.employeeService
      .getKaryawanByNik(this.nik)
      .subscribe({
      next: (response: any) => {
       console.log(response);
      },
        error: (error: any) => {
        console.error(error);
      }
    });
  }
  }

  openProfile(): void {
    const nik = localStorage.getItem('nik');
    if (nik) {
      this.employeeService
      .encryptNik(nik)
      .subscribe({
        next:(res:any)=>{
          console.log(
            'Encrypted Profile NIK:',
            res.encryptedNik
          );
          this.router.navigate([
            '/staff/profile',
            res.encryptedNik
          ]);
        },
        error:(err)=>{
          console.error(
            'Encrypt error:',
            err
          );
        }
      });
    }
  }

  logout(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('nik');
  this.router.navigate(['/login']);
  }
  editEmployee(emp: any) {
  this.nik = localStorage.getItem('nik');
  console.log('nik:', this.nik);
  this.router.navigate(['/staff/profile', emp.nik]);
  console.log(emp);
}
}
