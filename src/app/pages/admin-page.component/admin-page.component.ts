import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { EmployeeListService } from '../../services/services/employee-list-service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-page.component',
  standalone: true,
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
  imports: [CommonModule, RouterModule],
})
export class AdminPageComponent implements OnInit {
  pageTitle = 'Welcome to Admin Page';
  employees : any[] = [];
  nik: string | null = '';
  isEditMode: boolean = false;
  currentYear = new Date().getFullYear();
  constructor(public router: Router, private  employeeService: EmployeeListService,
              private authService: AuthService) {}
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

  console.log('NIK dari localStorage:', nik);

  if (!nik) {
    console.error('NIK tidak ditemukan di localStorage');
    return;
  }

  this.employeeService.encryptNik(nik).subscribe({

    next: (res: any) => {

      console.log('Response EncryptNik:', res);

      const encryptedNik = res.encryptedNik;

      if (!encryptedNik) {
        console.error('Encrypted NIK tidak ditemukan:', res);
        return;
      }

      this.router.navigate([
        '/admin/profile',
        encryptedNik
      ]);

    },

    error: (err) => {
      console.error('Encrypt error:', err);
      console.error('Status:', err.status);
      console.error('Response:', err.error);
    }

  });
}

logout(): void {

  this.authService.logout().subscribe({

    next: () => {
      this.clearSession();
    },

    error: (err) => {
      console.error('Logout error:', err);

      // Tetap membersihkan session di browser
      this.clearSession();
    }

  });

}

private clearSession(): void {

  localStorage.removeItem('nik');
  localStorage.removeItem('username');
  localStorage.removeItem('role');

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
