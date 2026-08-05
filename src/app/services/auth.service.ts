import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegisterModel } from '../models/register.model';
import { Router } from '@angular/router';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:5013/api/Karyawan';

  isLoggedIn(): boolean {
    const token = localStorage.getItem('token');
    return token !== null && token !== '';
  }

  constructor(private http: HttpClient, private router: Router) {}

   getNik(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Nik`);//untuk get Nik dari endpoint Nik di Api
  }

  register(formData: FormData): Observable<RegisterModel> {
     console.log("REGISTER SERVICE DIPANGGIL");
    /*
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });
  */

    return this.http.post<RegisterModel>(`${this.apiUrl}/Add`, formData);//Add adalah endpoint untuk menambahkan data karyawan baru
  }

  updateKaryawan(formData: FormData) {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.put(`${this.apiUrl}/Update`, formData, { headers });
  }
  getLogin(nik: string, password: string): Observable<any>{
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.post(`${this.apiUrl}/Login/${nik}/${password}`, {}, { headers });
  }

  logout(): void {

  this.http.post('https://localhost:5013/api/Karyawan/logout', {})
    .subscribe({
      next: () => {
        localStorage.removeItem('token');
        this.router.navigate(['/login']);
      },
      error: () => {
        localStorage.removeItem('token');
        this.router.navigate(['/login']);
      }
    });

  }

  uploadFile(formData: FormData) {
  return this.http.post(
    'http://localhost:5013/api/Karyawan/Upload',
    formData
  );
}
}
