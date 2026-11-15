import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmployeeListService {
  apiUrl = 'https://portofolioapi.runasp.net/api';

  constructor(private http: HttpClient) {}

  // Menampilkan seluruh data karyawan
  getEmployeeList(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/Karyawan/GetKaryawan`, { withCredentials: true });
  }

  // Menampilkan data karyawan berdasarkan NIK
  getKaryawanByNik(nik: string): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Karyawan/GetKaryawanByNik/${encodeURIComponent(nik)}`,
      { withCredentials: true },
    );
  }

  // Menghapus data karyawan berdasarkan NIK
  deleteEmployee(nik: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/Karyawan/Delete/${encodeURIComponent(nik)}`,
      {},
      { withCredentials: true },
    );
  }

  // Enkripsi NIK
  encryptNik(nik: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/Karyawan/EncryptNik/${encodeURIComponent(nik)}`, {
      withCredentials: true,
    });
  }

  // Dekripsi NIK
  decryptNik(encryptedNik: string): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/Karyawan/DecryptNik/${encodeURIComponent(encryptedNik)}`,
      { withCredentials: true },
    );
  }
}
