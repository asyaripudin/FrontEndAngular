import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormLoginComponent } from "../form-login/form-login.component";
import { RouterLink } from "@angular/router";
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { EmployeeListService } from '../../services/services/employee-list-service';

@Component({
  selector: 'app-admin-page.component',
  standalone: true,
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
  imports: [CommonModule, RouterLink, RouterModule],
})
export class AdminPageComponent {
  pageTitle = 'Welcome to Admin Page';
  employees : any[] = [];
  nik: string | null = '';
  isEditMode: boolean = false;
  constructor(public router: Router, private  employeeService: EmployeeListService) {}
   ngOnInit() {
     this.nik = localStorage.getItem('nik');
     console.log('NIK =', this.nik);
     console.log(
      'NIK Login :',
      this.nik
     );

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
              '/admin/profile',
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

  this.employeeService.encryptNik(emp.nik)
    .subscribe({
      next: (res) => {

        this.router.navigate([
          '/admin/register',
          res.encryptedNik
        ]);

        console.log('Employee:', emp);
        console.log('Encrypted:', res.encryptedNik);

      },
      error: (err) => {
        console.error(err);
      }
    });
}
}
