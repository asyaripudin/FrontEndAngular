import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { EmployeeListService }
from '../../services/services/employee-list-service';

import { FormsModule } from '@angular/forms';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { HttpClient }
from '@angular/common/http';
import { Router } from '@angular/router';
import { MatIcon } from "@angular/material/icon";
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [FormsModule, CommonModule, MatIcon, RouterModule],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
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
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}


  editEmployee(emp: any) {

  console.log('Edit data:', emp);

  this.employeeService.encryptNik(emp.nik)
    .subscribe({
      next: (res) => {

        console.log('Encrypted NIK:', res.encryptedNik);

        this.router.navigate([
          '/admin/register',
          res.encryptedNik
        ]);

      },
      error: (err) => {
        console.error('Encrypt error:', err);
      }
    });

}

  /*
  editEmployee(e: any): void {
  this.router.navigate(['/admin/register', e.nik]);
  }*/
  ngOnInit(): void {
    const role = localStorage.getItem('role');
    this.isAdmin = role === 'Admin';
    this.loadData();
  }

  deleteEmployee(e: any): void {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.employeeService.deleteEmployee(e.nik).subscribe({
        next: () => {
          alert('Employee deleted successfully');
          this.loadData(); // Refresh the employee list after deletion

        },
        error: (err) => {
          console.error(err);
        }
      });
    }
  }

   loadData(): void {

  this.employeeService.getEmployeeList().subscribe({

    next: (data: any[]) => {

      console.log('Data API:', data);

      this.employeeData = data;
      this.filteredData = [...data];

      this.updatePagination();

      this.cdr.detectChanges();
    },

    error: (err) => {
      console.error(err);
    }
  });
}
  onSearch(): void {

  const keyword = this.searchText
    .toLowerCase()
    .trim();

  if (!keyword) {

    this.filteredData = [...this.employeeData];

  } else {

    this.filteredData = this.employeeData.filter(emp =>
      (emp.nik ?? '')
        .toString()
        .toLowerCase()
        .includes(keyword)

      ||

      (emp.nama ?? '')
        .toString()
        .toLowerCase()
        .includes(keyword)

        ||
      (emp.jenisKelamin ?? '')
        .toString()
        .toLowerCase()
        .includes(keyword)

        ||
      (emp.alamat  ?? '')

        .toString()
        .toLowerCase()
        .includes(keyword)
    );
  }

  this.currentPage = 1;

  this.updatePagination();
}

  updatePagination(): void {
    this.totalPages =
      Math.ceil(this.filteredData.length / this.pageSize);
    const start =
      (this.currentPage - 1) * this.pageSize;
    const end =
      start + this.pageSize;
    this.paginatedData =
      this.filteredData.slice(start, end);
  }

  onPageSizeChange(): void {

    this.currentPage = 1;

    this.updatePagination();
  }

  nextPage(): void {

    if (this.currentPage < this.totalPages) {

      this.currentPage++;

      this.updatePagination();
    }
  }

  prevPage(): void {

    if (this.currentPage > 1) {

      this.currentPage--;

      this.updatePagination();
    }
  }

  firstPage(): void {

    this.currentPage = 1;

    this.updatePagination();
  }

  lastPage(): void {

    this.currentPage = this.totalPages;

    this.updatePagination();
  }
}
