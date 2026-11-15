import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './../../services/auth.service';
import { EmployeeListService } from '../../services/services/employee-list-service';

@Component({
  selector: 'app-staff-page.component',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './staff-page.component.html',
  styleUrls: ['./staff-page.component.scss'],
})
export class StaffPageComponent implements OnInit {
  pageTitle = 'Welcome to Staff Page';
  employees: any[] = [];

  nik: string | null = null;

  currentYear = new Date().getFullYear();

  constructor(
    public router: Router,
    private employeeService: EmployeeListService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    // Ambil identitas pengguna berdasarkan JWT Cookie
    this.authService.getMe().subscribe({
      next: (response: any) => {
        this.nik = response.nik ?? response.Nik;

        console.log('NIK dari JWT Cookie:', this.nik);

        if (this.nik) {
          this.employeeService.getKaryawanByNik(this.nik).subscribe({
            next: (employee: any) => {
              console.log('Data Employee:', employee);
            },
            error: (error: any) => {
              console.error('Get Employee Error:', error);
            },
          });
        }
      },
      error: (error: any) => {
        console.error('Get Me Error:', error);
        this.router.navigate(['/login']);
      },
    });
  }

  openProfile(): void {
    // Gunakan NIK yang diperoleh dari endpoint /Me
    if (!this.nik) {
      console.error('NIK pengguna belum tersedia.');
      return;
    }

    this.employeeService.encryptNik(this.nik).subscribe({
      next: (res: any) => {
        console.log('NIK Profile:', this.nik);
        console.log('Encrypted Profile NIK:', res.encryptedNik);

        this.router.navigate([
          '/staff/profile',
          res.encryptedNik,
        ]);
      },
      error: (err) => {
        console.error('Encrypt error:', err);
      },
    });
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.clearSession();
      },
      error: (err) => {
        console.error('Logout error:', err);
        this.clearSession();
      },
    });
  }

  private clearSession(): void {
    // JWT HttpOnly Cookie dihapus oleh backend melalui logout.
    this.nik = null;

    this.router.navigate(['/login']);
  }

  editEmployee(emp: any): void {
    this.employeeService.encryptNik(emp.nik).subscribe({
      next: (res: any) => {
        this.router.navigate([
          '/staff/register',
          res.encryptedNik,
        ]);

        console.log('Employee:', emp);
        console.log('Encrypted NIK:', res.encryptedNik);
      },
      error: (err) => {
        console.error('Encrypt error:', err);
      },
    });
  }
}
