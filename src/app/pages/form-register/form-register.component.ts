import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { finalize } from 'rxjs/operators';
import { provideMomentDateAdapter } from '@angular/material-moment-adapter';
import { formatDate } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { RouterModule } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import Swal from 'sweetalert2';
import { EmployeeListService } from '../../services/services/employee-list-service';
import { ChangeDetectorRef } from '@angular/core';
import { Observable } from 'rxjs';
import moment from 'moment';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};
@Component({
  selector: 'app-form-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatFormFieldModule,
    RouterModule,
    MatProgressSpinnerModule,
  ],

  providers: [
    provideMomentDateAdapter(),
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    {
      provide: MAT_DATE_LOCALE,
      useValue: 'id-ID',
    },
  ],

  templateUrl: './form-register.component.html',
  styleUrls: ['./form-register.component.scss'],
})
export class FormRegisterComponent implements OnInit {
  isEditMode: boolean = false; // Menentukan Register atau Update
  isUpdateSuccess = false; // Menentukan apakah Update sudah berhasil
  isEditPage: boolean = false;
  nik: string | null = null;
  pageTitle = 'Register';
  registerForm!: FormGroup;
  submitted = false;

  minDate!: Date;
  maxDate!: Date;
  today = new Date();
  startDate = new Date();
  photoPreview: string = 'icon/icon_foto.png';
  selectedFile: File | null = null;
  isLoading = false;
  loadingMessage = '';
  role: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private employeeService: EmployeeListService,
    private cdr: ChangeDetectorRef,
  ) {
    this.maxDate = new Date();
    this.maxDate.setFullYear(this.maxDate.getFullYear() + 100);

    this.minDate = new Date();
    this.minDate.setFullYear(this.minDate.getFullYear() - 100);

    this.startDate.setFullYear(this.startDate.getFullYear());
    this.registerForm = this.fb.group({
      nik: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],

      nama: ['', Validators.required],
      jenisKelamin: [''],
      status: ['', Validators.required],
      tempatLahir: ['', Validators.required],
      tanggalLahir: [null, Validators.required],
      alamat: ['', Validators.required],

      email: ['', [Validators.required, Validators.email]],

      noTelp: ['', [Validators.required, Validators.pattern(/^[0-9]+$/)]],

      photo: [null],
      isActive: [true],
      password: [''],
    });
  }

  ngOnInit(): void {
    this.role = localStorage.getItem('role') || '';
    console.log('Role:', this.role);

    // Membedakan halaman Edit Employee dan Employee Profile
    const currentPath = this.route.snapshot.routeConfig?.path;

    this.isEditPage = currentPath === 'register/:nik';

    console.log('Current Path:', currentPath);
    console.log('Is Edit Page:', this.isEditPage);

    this.route.paramMap.subscribe((params) => {
      const encryptedNik = params.get('nik');

      if (encryptedNik) {
        this.isEditMode = true;

        // Judul halaman berdasarkan route
        this.pageTitle = this.isEditPage ? 'Update Employee' : 'Update Profile';

        this.employeeService.decryptNik(encryptedNik).subscribe({
          next: (response: any) => {
            console.log('NIK hasil decrypt:', response.nik);

            this.nik = response.nik;
            this.getKaryawanByNik(response.nik);
          },
          error: (error: any) => {
            console.error('Decrypt NIK Error:', error);
          },
        });
      } else {
        this.isEditMode = false;
        this.pageTitle = 'Register';

        this.registerForm.reset({
          jenisKelamin: '',
          status: '',
          isActive: true,
        });

        this.loadNik();
      }
    });
  }
  loadNik(): void {
    this.authService.getNik().subscribe({
      next: (response: any) => {
        console.log('Response GetNik:', response);
        console.log('Response Type:', typeof response);

        let nik: string = '';

        if (typeof response === 'string' || typeof response === 'number') {
          nik = String(response).trim();
        } else if (typeof response === 'object' && response !== null) {
          const value =
            response.nik ?? response.data?.nik ?? response.result?.nik ?? response.data ?? null;

          nik = value !== null ? String(value).trim() : '';
        }

        if (nik) {
          this.registerForm.patchValue({
            nik: nik,
          });

          console.log('NIK berhasil diisi:', nik);
        } else {
          console.error('NIK tidak ditemukan:', response);
        }
      },

      error: (err: any) => {
        console.error('Error GetNik:', err);
      },
    });
  }
  get f() {
    return this.registerForm.controls;
  }

  getKaryawanByNik(nik: string): void {
    this.employeeService.getKaryawanByNik(nik).subscribe({
      next: (response: any) => {
        console.log('Response Karyawan:', response);
        console.log('Photo:', response.photo);
        this.registerForm.patchValue({
          nik: response.nik,
          nama: response.nama,
          jenisKelamin: response.jenisKelamin,
          status: response.status,
          tempatLahir: response.tempatLahir,
          tanggalLahir: response.tanggalLahir,
          alamat: response.alamat,
          email: response.email,
          noTelp: response.noTelp,
          photo: response.photo,
          isActive: response.user?.isActive,
        });
        this.registerForm.markAsPristine();
        // Tampilkan foto lama saat mode Update
        if (response.photo) {
          this.photoPreview = response.photo;
          //this.photoPreview = 'http://localhost:5013/uploads/' + response.photo;
        } else {
          this.photoPreview = 'icon/icon_foto.png';
        }
      },

      error: (error: any) => {
        console.error(error);
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      // Validasi tipe file
      const allowedTypes = ['image/jpeg', 'image/png'];

      if (!allowedTypes.includes(file.type)) {
        Swal.fire('Invalid File', 'Only JPG and PNG are allowed.', 'warning');
        input.value = '';
        return;
      }

      // Validasi ukuran maksimal 1 MB
      if (file.size > 1024 * 1024) {
        Swal.fire('Invalid File', 'Maximum photo size is 1 MB.', 'warning');
        input.value = '';
        return;
      }

      this.selectedFile = file;

      // Aktifkan tombol Update
      this.registerForm.markAsDirty();

      // Preview foto baru
      const reader = new FileReader();

      reader.onload = () => {
        this.photoPreview = reader.result as string;
        console.log('Preview foto:', this.photoPreview);
      };

      reader.readAsDataURL(file);
    }
  }
  onSubmit(): void {
    this.submitted = true;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formValue = this.registerForm.value;
    const formData = new FormData();

    formData.append('nik', String(formValue.nik ?? ''));
    formData.append('nama', formValue.nama ?? '');
    formData.append('jenisKelamin', formValue.jenisKelamin ?? '');
    formData.append('status', formValue.status ?? '');
    formData.append('tempatLahir', formValue.tempatLahir ?? '');

    const tanggalLahir = formValue.tanggalLahir;

    const formattedDate = tanggalLahir ? moment(tanggalLahir).format('YYYY-MM-DD') : '';

    formData.append('tanggalLahir', formattedDate);
    formData.append('alamat', formValue.alamat ?? '');
    formData.append('email', formValue.email ?? '');
    formData.append('noTelp', formValue.noTelp ?? '');
    formData.append('isActive', String(formValue.isActive));

    // Password wajib dikirim saat Register.
    // Saat Update hanya dikirim jika diisi.
    if (!this.isEditMode || formValue.password) {
      formData.append('password', formValue.password ?? '');
    }

    // Upload foto jika ada foto baru.
    if (this.selectedFile) {
      formData.append('PhotoFile', this.selectedFile);
    }

    console.log('MODE EDIT:', this.isEditMode);

    // MODE UPDATE
    if (this.isEditMode) {
      this.loadingMessage = 'Updating Process...';

      Swal.fire({
        title: 'Updating Process...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      this.authService
        .updateKaryawan(formData)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.loadingMessage = '';
            Swal.close();
          }),
        )
        .subscribe({
          next: (res) => {
            console.log('Update berhasil:', res);

            this.isUpdateSuccess = true;

            this.registerForm.markAsPristine();

            this.selectedFile = null;

            // Reset input file
            const fileInput = document.getElementById('photo') as HTMLInputElement;

            if (fileInput) {
              fileInput.value = '';
            }

            // Perbarui preview menggunakan URL foto terbaru
            if (res.photo) {
              this.photoPreview = res.photo;
            }

            Swal.fire({
              title: 'Update Successful',
              text: 'Data has been updated successfully.',
              icon: 'success',
              confirmButtonText: 'OK',
            });
          },

          error: (err) => {
            console.error('Update gagal:', err);

            Swal.fire({
              title: 'Update Failed',
              text: err.error?.message || 'Data gagal diperbarui.',
              icon: 'error',
              confirmButtonText: 'OK',
            });
          },
        });
    } else {
      // MODE REGISTER
      this.loadingMessage = 'Registering Process...';

      Swal.fire({
        title: 'Registration Process...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      this.authService
        .register(formData)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.loadingMessage = '';
            Swal.close();
          }),
        )
        .subscribe({
          next: (res) => {
            console.log('Register berhasil:', res);

            this.registerForm.reset({
              nik: '',
              nama: '',
              jenisKelamin: '',
              status: '',
              tempatLahir: '',
              tanggalLahir: null,
              alamat: '',
              email: '',
              noTelp: '',
              photo: null,
              isActive: true,
              password: '',
            });

            this.registerForm.markAsPristine();
            this.registerForm.markAsUntouched();
            this.submitted = false;

            this.selectedFile = null;
            this.photoPreview = 'icon/icon_foto.png';

            const fileInput = document.getElementById('photo') as HTMLInputElement;

            if (fileInput) {
              fileInput.value = '';
            }

            console.log('Form setelah reset:', this.registerForm.value);

            this.loadNik();

            Swal.fire({
              title: 'Registration Successful',
              text: 'Data has been registered successfully.',
              icon: 'success',
              confirmButtonText: 'OK',
            });
          },
        });
    }
  }
}
