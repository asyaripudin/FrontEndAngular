import { Component, OnInit  } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE
} from '@angular/material/core';

import {
  provideMomentDateAdapter
} from '@angular/material-moment-adapter';
import { formatDate } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { RouterModule } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs/operators';//agar efek loading tampil walaupun alert update sukses dicomment
import Swal from 'sweetalert2';
import { EmployeeListService } from '../../services/services/employee-list-service';
import { ChangeDetectorRef } from '@angular/core';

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
      useValue: 'id-ID'
    }
  ],

  templateUrl: './form-register.component.html',
   styleUrls: ['./form-register.component.scss']
})
export class FormRegisterComponent implements OnInit {

  isEditMode: boolean = false; // Menentukan Register atau Update
  isUpdateSuccess = false;  // Menentukan apakah Update sudah berhasil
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

  constructor(
  private fb: FormBuilder,
  private authService: AuthService,
  private route: ActivatedRoute,
  private employeeService: EmployeeListService,
  private cdr: ChangeDetectorRef
) {

  this.maxDate = new Date();
  this.maxDate.setFullYear(
    this.maxDate.getFullYear() + 100
  );

  this.minDate = new Date();
  this.minDate.setFullYear(
    this.minDate.getFullYear() - 100
  );

  this.startDate.setFullYear(
    this.startDate.getFullYear()
  );

  this.registerForm = this.fb.group({
    nik: ['', Validators.required],
    nama: ['', Validators.required],
    jenisKelamin: [''],
    status: ['', Validators.required],
    tempatLahir: ['', Validators.required],
    tanggalLahir: ['', Validators.required],
    alamat: ['', Validators.required],
    email: ['', Validators.required],
    noTelp: ['', Validators.required],
    photo: [null],
    isActive: [true, Validators.required],
    password:['']
  });
}

ngOnInit(): void {

  this.route.paramMap.subscribe(params => {

    const encryptedNik = params.get('nik');
    //this.nik = params.get('nik');

    if (encryptedNik) {

      this.isEditMode = true;
      this.pageTitle = 'Update';

      this.employeeService.decryptNik(encryptedNik).subscribe({
        next: (response: any) => {

          console.log(
            'NIK hasil decrypt:',
            response.nik
          );

          this.nik = response.nik;
          //this.registerForm.reset(); // penting!
          this.getKaryawanByNik(response.nik);
        }
      });
    } else {
      this.isEditMode = false;
      this.pageTitle = 'Register';

      this.registerForm.reset({
        jenisKelamin: '',   // penting
        status: '',
        isActive: true
  });

     this.loadNik();
   }
});
}
  loadNik(): void { //fungsi void untuk load nik dari api

    this.authService.getNik().subscribe({
      next: (response) => {

        console.log(response);

        this.registerForm.patchValue({
          nik: response
        });

      },

      error: (error) => {
        console.log(error);
      }
    });

  }
  get f() {
    return this.registerForm.controls;
  }


  getKaryawanByNik(nik: string): void {

  this.employeeService.getKaryawanByNik(nik).subscribe({

    next: (response: any) => {

      console.log("Response Karyawan:", response);
      console.log("Photo:", response.photo);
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
        isActive: response.user?.isActive

     });
     this.registerForm.markAsPristine();
     // Tampilkan foto lama saat mode Update
     if (response.photo) {

        this.photoPreview =
          'http://localhost:5013/uploads/' + response.photo;

      } else {

        this.photoPreview =
          'icon/icon_foto.png';
      }

    },

    error: (error: any) => {
      console.error(error);
    }

  });

  }

  /*
   onFileSelected(event: Event): void {

     const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
        const file = input.files[0];
         // Validasi ekstensi file
        const allowedExtensions = [
          'jpg',
          'jpeg',
          'png',
          'tif',
          'gif'
        ];

        const extension = file.name
        .split('.')
        .pop()
        ?.toLowerCase();

        if (!extension || !allowedExtensions.includes(extension)) {
          alert(
            'Format file tidak valid. Hanya diperbolehkan: ' +
              allowedExtensions.join(', ')
          );
          return;
        }
          // Validasi ukuran file 1 MB
        const maxSize = 1 * 1024 * 1024; // 1 MB
        if (file.size > maxSize) {
          alert('Ukuran file terlalu besar. Maksimal 1 MB.');

          input.value = '';
          this.selectedFile = null;
          this.photoPreview = 'icon/icon_foto.jpg';

          return;
        }

          // Jika valid
        //this.selectedFile = file;
         this.selectedFile = input.files[0];


        this.registerForm.patchValue({
          photo: file
        });

        const reader = new FileReader();

        reader.onload = () => {
        this.photoPreview = reader.result as string;
      };

      reader.readAsDataURL(this.selectedFile);
      this.registerForm.patchValue({photo: this.selectedFile });

   }

 }
*/
   onFileSelected(event: Event): void {

  console.log('FILE SELECTED DIPANGGIL');

  const input = event.target as HTMLInputElement;

  if (!input.files || input.files.length === 0) {
    return;
  }

  const file = input.files[0];

  console.log('Nama file:', file.name);
  console.log('Ukuran:', file.size);

  this.selectedFile = file;

  const reader = new FileReader();

  reader.onload = (e: ProgressEvent<FileReader>) => {

    console.log('HASIL READER:', e.target?.result);

    this.photoPreview = e.target?.result as string;

    console.log('PHOTO PREVIEW:', this.photoPreview);
    this.cdr.detectChanges();

  };

  reader.onerror = (error) => {
    console.error('FILE READER ERROR:', error);
  };

  reader.readAsDataURL(file);
}

  upload() {

  console.log("File:", this.selectedFile);
  console.log("NIK:", this.registerForm.value.nik);

  if (!this.selectedFile) {
    console.log("File belum dipilih");
    return;
  }

  const reader= new FileReader();
  reader.onload = () => {
    this.photoPreview = reader.result as string;
  };

  reader.readAsDataURL(this.selectedFile);


  const formData = new FormData();

  formData.append('file', this.selectedFile);
  formData.append('nik', String(this.registerForm.value.nik));


  this.authService.uploadFile(formData).subscribe({
    next: (res) => {
      console.log("Upload sukses:", res);
    },
    error: (err) => {
      console.log("Upload error:", err);
    }
  });

}


  onSubmit1(){
    console.log("SUBMIT DIPANGGIL");

    this.submitted = true;
    if (this.registerForm.invalid) {

      console.log("FORM INVALID");

      Object.keys(this.registerForm.controls).forEach(key => {

      const control = this.registerForm.get(key);

    if(control?.invalid){
      console.log("INVALID FIELD:", key);
      console.log("ERROR:", control.errors);
    }

    });

     return;
   }
   console.log("LANJUT SUBMIT");

   this.isLoading = true;
    const formValue = this.registerForm.value;
    const formData = new FormData();
    formData.append('nik', String(formValue.nik));
    formData.append('nama', formValue.nama);
    formData.append('jenisKelamin', formValue.jenisKelamin);
    formData.append('status', formValue.status);
    formData.append('tempatLahir', formValue.tempatLahir);
    formData.append('tanggalLahir', formatDate(formValue.tanggalLahir, 'yyyy-MM-dd', 'en-US'));
    formData.append('alamat', formValue.alamat);
    formData.append('email', formValue.email);
    formData.append('noTelp', formValue.noTelp);
    formData.append('isActive', String(formValue.isActive));
    formData.append('password', formValue.password ?? '');

    console.log("FORM VALID:", this.registerForm.valid);
    console.log("FORM VALUE:", this.registerForm.value);


    if (this.selectedFile) {
       formData.append('photo', this.selectedFile);
    }
     // MODE UPDATE
    this.isEditMode=false;
    console.log("MODE EDIT:", this.isEditMode);

  }

  onSubmit() {

   this.submitted = true;
     if (this.registerForm.invalid) {
      return;
    }
   this.isLoading = true;
   const formValue = this.registerForm.value;
   const formData = new FormData();

   formData.append('nik', String(formValue.nik));
   formData.append('nama', formValue.nama);
   formData.append('jenisKelamin', formValue.jenisKelamin);
   formData.append('status', formValue.status);
   formData.append('tempatLahir', formValue.tempatLahir);
   formData.append('tanggalLahir', formatDate(formValue.tanggalLahir, 'yyyy-MM-dd', 'en-US'));
   formData.append('alamat', formValue.alamat);
   formData.append('email', formValue.email);
   formData.append('noTelp', formValue.noTelp);
   formData.append('isActive', String(formValue.isActive));
   formData.append('password', formValue.password ?? '');

   if (this.selectedFile) {
       formData.append('photo', this.selectedFile);
  }
  // MODE UPDATE
  //this.isEditMode=false;
  console.log("MODE EDIT:", this.isEditMode);
  if (this.isEditMode) {
    console.log('PAYLOAD:', formData);
    this.loadingMessage = 'Updating Process...';
    this.isLoading = true;

    Swal.fire({
    title: 'Updating Process...',
    text: 'Please wait',
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
      }
    });
    //setTimeout(() => {
    this.authService.updateKaryawan(formData).subscribe({
    next: (res) => {
      console.log('Update berhasil', res);
      this.isUpdateSuccess = true;

      this.isLoading = false;
      this.loadingMessage = '';
      console.log('isUpdateSuccess =', this.isUpdateSuccess);
      //alert('Data berhasil diupdate');
      Swal.close();
      Swal.fire({
        title: 'Update Successful',
        text: 'Data has been updated successfully.',
        icon: 'success',
        confirmButtonText: 'OK'
      });
      this.registerForm.markAsPristine();
    },
    error: (err) => {
      console.error(err);
      this.isLoading = false;
      this.loadingMessage = '';
    }
  });
  //}, 5000); // Simulasi delay 1 detik
  } else {
  // MODE REGISTER
  this.loadingMessage = 'Registering Process...';
  this.isLoading = true;
  //this.loadingMessage = '';

  Swal.fire({
  title: 'Registration Process...',
  text: 'Please wait',
  allowOutsideClick: false,
  didOpen: () => {
    Swal.showLoading();
    }
  });
   console.log("=== ISI FORM DATA ===");

  formData.forEach((value, key) => {
    console.log(key, value);
  });
  //setTimeout(() => {


  this.authService.register(formData).subscribe({
    next: (res) => {
      console.log('Add sukses', res);
      this.isLoading = false;
      this.loadingMessage = '';

      Swal.close();
      Swal.fire({
        title: 'Registration Successfully',
        text: 'Data has been registered successfully.',
        icon: 'success',
        confirmButtonText: 'OK'
      });
    },
    error: (err) => {
      this.isLoading = false;
      this.loadingMessage = '';
      console.error(err);
    }
  });

  }
 }
}

