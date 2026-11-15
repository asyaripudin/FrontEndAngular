import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';

import { CommonModule, isPlatformBrowser } from '@angular/common';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { EmployeeListService } from '../../services/services/employee-list-service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [FormsModule, CommonModule, MatIcon, RouterModule],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss'],
})
export class EmployeeListComponent implements OnInit {
  isAdmin = false;
  employeeData: any[] = [];
  paginatedData: any[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  pageSizeOptions: number[] = [3, 5, 10, 20, 50];
  searchText: string = '';
  totalPages: number = 1;
  filteredData: any[] = [];

  constructor(
    private employeeService: EmployeeListService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  // Inisialisasi component
  ngOnInit(): void {

  if (isPlatformBrowser(this.platformId)) {

    this.authService.getMe().subscribe({

      next: (user: any) => {

        console.log('User Login:', user);

        const role = user.role ?? user.Role;

        console.log('Role dari JWT Cookie:', role);

        this.isAdmin =
          role?.trim().toLowerCase() === 'admin';

        console.log('Status isAdmin:', this.isAdmin);

        this.loadData();

        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error('Get Me Error:', err);

        this.isAdmin = false;

      }

    });

  }

}

  // Edit data karyawan
  editEmployee(emp: any): void {
    console.log('Edit data:', emp);

    this.employeeService.encryptNik(emp.nik).subscribe({
      next: (res: any) => {
        console.log('Encrypted NIK:', res.encryptedNik);

        this.router.navigate(['/admin/register', res.encryptedNik]);
      },

      error: (err) => {
        console.error('Encrypt error:', err);
      },
    });
  }

  // Menghapus data karyawan
  deleteEmployee(emp: any): void {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.employeeService.deleteEmployee(emp.nik).subscribe({
        next: () => {
          alert('Employee deleted successfully');

          this.loadData();
        },

        error: (err) => {
          console.error('Delete error:', err);
        },
      });
    }
  }

  // Mengambil data karyawan dari API
  loadData(): void {
    this.employeeService.getEmployeeList().subscribe({
      next: (data: any[]) => {
        console.log('Data API:', data);

        this.employeeData = data;

        this.filteredData = [...data];

        this.currentPage = 1;

        this.updatePagination();

        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Load data error:', err);
      },
    });
  }

  // Pencarian data karyawan
  onSearch(): void {
    const keyword = this.searchText.toLowerCase().trim();

    if (!keyword) {
      this.filteredData = [...this.employeeData];
    } else {
      this.filteredData = this.employeeData.filter(
        (emp) =>
          (emp.nik ?? '').toString().toLowerCase().includes(keyword) ||
          (emp.nama ?? '').toString().toLowerCase().includes(keyword) ||
          (emp.jenisKelamin ?? '').toString().toLowerCase().includes(keyword) ||
          (emp.alamat ?? '').toString().toLowerCase().includes(keyword),
      );
    }

    this.currentPage = 1;

    this.updatePagination();
  }

  // Mengatur pagination
  updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredData.length / this.pageSize));

    const start = (this.currentPage - 1) * this.pageSize;

    const end = start + this.pageSize;

    this.paginatedData = this.filteredData.slice(start, end);
  }

  // Mengubah jumlah data per halaman
  onPageSizeChange(): void {
    this.currentPage = 1;

    this.updatePagination();
  }

  // Halaman berikutnya
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;

      this.updatePagination();
    }
  }

  // Halaman sebelumnya
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;

      this.updatePagination();
    }
  }

  // Halaman pertama
  firstPage(): void {
    this.currentPage = 1;

    this.updatePagination();
  }

  // Halaman terakhir
  lastPage(): void {
    this.currentPage = this.totalPages;

    this.updatePagination();
  }
}
