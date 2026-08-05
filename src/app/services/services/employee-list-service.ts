import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs/internal/Observable';
import { Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class EmployeeListService {
  //apiUrl = 'http://localhost:5013/api/Karyawan/GetKaryawan';
  apiUrl = 'http://localhost:5013/api/Karyawan';
  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  getEmployeeList(): Observable<any[]> {
    let token = '';
     if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }

    const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });
    return this.http.get<any[]>(`${this.apiUrl}/GetKaryawan`, { headers });
  }
  getKaryawanByNik(nik: string): Observable<any> {

  return this.http.get<any>(
    `${this.apiUrl}/GetKaryawanByNik/${nik}`
  );

  }
  deleteEmployee(nik: string): Observable<any> {
    let token = '';
     if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }

    const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });
    return this.http.put(`http://localhost:5013/api/Karyawan/Delete/${nik}`, { headers });

  }
  encryptNik(nik: string): Observable<any> {

    return this.http.get<any>(
      `${this.apiUrl}/EncryptNik/${nik}`
    );

  }
  decryptNik(encryptedNik:string): Observable<any>{

  return this.http.get<any>(
    `${this.apiUrl}/DecryptNik/${encryptedNik}`
  );

  }

}
