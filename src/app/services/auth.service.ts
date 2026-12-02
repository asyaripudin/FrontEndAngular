import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegisterModel } from '../models/register.model';
import { Router } from '@angular/router';
import { map, catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'https://portofolioapi.runasp.net/api';

  isLoggedIn(): Observable<boolean> {
    return this.http.get<any>(`${this.apiUrl}/Karyawan/Me`, { withCredentials: true }).pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }
  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  getNik(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Karyawan/Nik`); //untuk get Nik dari endpoint Nik di Api
  }

  register(formData: FormData): Observable<RegisterModel> {
    console.log('REGISTER SERVICE DIPANGGIL');
    return this.http.post<RegisterModel>(`${this.apiUrl}/Karyawan/Add`, formData); //Add adalah endpoint untuk menambahkan data karyawan baru
  }

  updateKaryawan(formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/Karyawan/Update`, formData, {
      withCredentials: true,
    });
  }
  getLogin(nik: string, password: string): Observable<any> {
    const request = { nik, password };

    return this.http.post(`${this.apiUrl}/Karyawan/Login`, request, { withCredentials: true });
  }

  getMe(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/Karyawan/Me`, { withCredentials: true });
  }

  getInvoiceNumber(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Order/InvoiceNumber`); //untuk get Invoice Number dari endpoint InvoiceNumber di Api
  }

  getCustomer(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Customer/GetCustomer`); //untuk get Customer dari endpoint GetCustomer di Api
  }

  getProduct(ProductID: string): Observable<any> {
    return this.http.get(`
      ${this.apiUrl}/Product/GetProductByProductId/${ProductID}`, { withCredentials: true }); //untuk get Product dari endpoint GetProduct di Api
  }

  getProducts(): Observable<any> {
  return this.http.get(
    `${this.apiUrl}/Product/GetProduct`,
    {
      withCredentials: true
    }
  );
}

  logout(): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/Karyawan/Logout`,
      {},
      {
        withCredentials: true,
      },
    );
  }
}
