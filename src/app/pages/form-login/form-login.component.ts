import { Router, RouterLink } from '@angular/router';
import { AuthService } from './../../services/auth.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs/operators';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-form-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIcon,
    RouterLink,
    MatProgressSpinnerModule,
  ],
  templateUrl: './form-login.component.html',
  styleUrl: './form-login.component.scss',
})
export class FormLoginComponent implements OnInit {
  loginForm: FormGroup;
  pageTitle = 'Login';
  hidePassword = true;
  isLoading = false;
  loadingMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      nik: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{10}$/), // 16 digit angka
        ],
      ],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit() {}
  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const nik = this.loginForm.get('nik')?.value.trim();
    const password = this.loginForm.get('password')?.value.trim();

    this.isLoading = true;
    this.loadingMessage = 'Memproses login...';

    this.authService
      .getLogin(nik, password)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: any) => {
          console.log('Login berhasil:', response);

          // Ambil data dari response API
          const nikLogin = response.nik ?? response.Nik;
          const username = response.username ?? response.Username;
          const role = response.role ?? response.Role;

          console.log('NIK Login:', nikLogin);
          console.log('Username Login:', username);
          console.log('Role Login:', role);

          // Validasi response
          if (!nikLogin || !role) {
            Swal.fire({
              icon: 'error',
              title: 'Login Gagal',
              text: 'Data NIK atau Role tidak ditemukan dari server',
            });
            return;
          }

          // Simpan identitas user
          localStorage.setItem('nik', nikLogin);
          localStorage.setItem('username', username ?? '');
          localStorage.setItem('role', role);

          // Redirect berdasarkan role
          if (role.toLowerCase() === 'admin') {
            this.router.navigate(['/admin']);
          } else if (role.toLowerCase() === 'staff') {
            this.router.navigate(['/staff']);
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Login Gagal',
              text: 'Role tidak dikenali',
            });
          }
        },

        error: (err) => {
          console.error('Login Error:', err);
          console.log('LOGIN GAGAL');
          console.log('HTTP Status:', err.status);
          console.log('Error Detail:', err.error);

          Swal.fire({
            icon: 'error',
            title: 'Login Gagal',
            text:
              err.status === 401
                ? 'NIK atau Password salah'
                : 'Terjadi kesalahan saat menghubungi server',

          });
        },
      });
  }
}
