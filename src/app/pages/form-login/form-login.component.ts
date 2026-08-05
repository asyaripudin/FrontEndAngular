import { Router, RouterLink } from '@angular/router';
import { AuthService } from './../../services/auth.service';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule  } from '@angular/material/form-field';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs/operators';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-form-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIcon, RouterLink, MatProgressSpinnerModule],
  templateUrl: './form-login.component.html',
  styleUrl: './form-login.component.scss',
})
export class FormLoginComponent implements OnInit {
  loginForm: FormGroup;
  pageTitle = 'Login';
  hidePassword = true;
  isLoading = false;
  loadingMessage = '';

  constructor(private fb: FormBuilder,  private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
     nik: [
    '',
    [
      Validators.required,
      Validators.pattern(/^\d{10}$/) // 16 digit angka
    ]
  ],
  password: ['', [Validators.required, Validators.minLength(6)]]
  });
  }

  ngOnInit() {
  }
  onSubmit() {
        console.log('Form Valid:', this.loginForm.valid);
        console.log('Form Value:', this.loginForm.value);
        console.log('Form Errors:', this.loginForm.errors);
        if (!this.loginForm.valid) {

          if (this.loginForm.get('nik')?.hasError('required')) {
              Swal.fire('Gagal', 'NIK wajib diisi', 'error');
              return;
          }

          if (this.loginForm.get('nik')?.hasError('nik')) {
              Swal.fire('Gagal', 'NIK tidak valid', 'error');
              return;
          }

          if (this.loginForm.get('password')?.hasError('required')) {
              Swal.fire('Gagal', 'Password wajib diisi', 'error');
              return;
          }

          if (this.loginForm.get('password')?.hasError('minlength')) {
              Swal.fire('Gagal', 'Password minimal 6 karakter', 'error');
              return;
          }

          return;
      }

      const nik = this.loginForm.get('nik')?.value.trim();
      const password = this.loginForm.get('password')?.value.trim();
      console.log('NIK:', nik);
      console.log('Password:', password);

      this.isLoading = true;
      this.loadingMessage = 'Wait...';

      this.authService.getLogin(nik, password)
      .subscribe({
      next: (response) => {
        console.log('Login berhasil', response);
        console.log('Role:', response.role);
        // Simpan token jika ada
        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.role);
        localStorage.setItem('nik', response.nik);
         if (response.role === 'Admin') {
        this.router.navigate(['/admin']);
      }
      else if (response.role === 'Staff') {
        this.router.navigate(['/staff']);
      }
      else {
        Swal.fire({
          icon: 'error',
          title: 'Login Gagal',
          text: 'Role tidak dikenali'
        });
      }
      },
      error: (err) => {
          Swal.fire({
        icon: 'error',
        title: 'Login Gagal',
        text: 'NIK atau Password salah'
      });

      }
    });
  }
}
