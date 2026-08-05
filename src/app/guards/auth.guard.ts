import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  if (authService.isLoggedIn()) {
    return true;
  }

  Swal.fire({
    icon: 'warning',
    title: 'Akses Ditolak',
    text: 'Anda harus login terlebih dahulu.',
    confirmButtonText: 'OK'
  }).then(() => {
    router.navigate(['/login']);
  });
  router.navigate(['/login']);
  return false;
};
