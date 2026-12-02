import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { MatIcon } from '@angular/material/icon';
interface Customer {
  customerId: string;
  customerName: string;
}

interface Product {
  productId: string;
  productName: string;
  barcode: string;
  price: number;
}

interface OrderDetail {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIcon],
  templateUrl: './order.component.html',
})
export class OrderComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  apiUrl = 'https://portofolioapi.runasp.net/api/Order/Add';

  // Order Header
  orderForm!: FormGroup;
  invoiceNumber = '';
  transactionDate = '';

  customerId = '';
  customers: Customer[] = [];

  productId = '';
  products: Product[] = [];

  paymentMethod = 'Cash';
  amountPaid = 0;

  // Search Product
  searchProduct = '';

  // Data Product (sementara)
  /*
  products: Product[] = [
    {
      productId: 'P-000001',
      productName: 'Laptop',
      barcode: '89910001',
      price: 5000000
    },
    {
      productId: 'P-000002',
      productName: 'Mouse',
      barcode: '89910002',
      price: 150000
    },
    {
      productId: 'P-000003',
      productName: 'Keyboard',
      barcode: '89910003',
      price: 250000
    }
  ];
 */
  // Cart / Order Details
  orderDetails: OrderDetail[] = [];

  constructor(
    private fb: FormBuilder,
    //private authService: AuthService
  ) {}
  ngOnInit(): void {
    // 1. Inisialisasi FormGroup terlebih dahulu
    this.orderForm = this.fb.group({
      invoiceNumber: [''],
    });
    this.loadInvoiceNumber();
    this.setTransactionDate();
    this.getCustomer();
    this.getProducts();
  }

  // Generate Invoice Number
  generateInvoiceNumber(): void {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const dateKey = `${year}${month}${day}`;

    const storageKey = `orderCounter_${dateKey}`;

    let counter = Number(localStorage.getItem(storageKey) || 0);

    counter++;

    localStorage.setItem(storageKey, counter.toString());

    this.invoiceNumber = `ORD-${dateKey}-${String(counter).padStart(3, '0')}`;
  }

  // load Invoice Number from API
  loadInvoiceNumber(): void {
    this.authService.getInvoiceNumber().subscribe({
      next: (response: any) => {
        console.log('Response GetInvoiceNumber:', response);
        console.log('Response Type:', typeof response);

        let invoiceNumber: string = '';

        if (typeof response === 'string' || typeof response === 'number') {
          invoiceNumber = String(response).trim();
        } else if (typeof response === 'object' && response !== null) {
          const value =
            response.invoiceNumber ??
            response.data?.invoiceNumber ??
            response.result?.invoiceNumber ??
            response.data ??
            null;

          invoiceNumber = value !== null ? String(value).trim() : '';
        }

        if (invoiceNumber) {
          this.orderForm.patchValue({
            invoiceNumber: invoiceNumber,
          });

          console.log('Invoice Number berhasil diisi:', invoiceNumber);
        } else {
          console.error('Invoice Number tidak ditemukan:', response);
        }
      },

      error: (err: any) => {
        console.error('Error GetInvoiceNumber:', err);
      },
    });
  }
  get f() {
    return this.orderForm.controls;
  }

  getCustomer(): void {
    this.authService.getCustomer().subscribe({
      next: (response: any) => {
        console.log('Response GetCustomer:', response);
        console.log('Response Type:', typeof response);
        console.log('Is Array:', Array.isArray(response));

        // Mengambil array customer
        let data = response;

        if (!Array.isArray(data)) {
          data = response.data ?? response.result ?? [];
        }

        // Mapping data customer
        this.customers = data.map((item: any) => ({
          customerId: item.customerId ?? item.CustomerId,

          customerName: item.customerName ?? item.CustomerName,
        }));

        console.log('Customers:', this.customers);
      },

      error: (err: any) => {
        console.error('Error GetCustomer:', err);
      },
    });
  }

  getProduct(productId: string): void {
    if (!productId) {
      console.error('Product ID wajib diisi');
      return;
    }

    this.authService.getProduct(productId).subscribe({
      next: (response: any) => {
        console.log('Response GetProduct:', response);

        let product = response;

        // Antisipasi response dengan wrapper data/result
        if (response.data) {
          product = response.data;
        } else if (response.result) {
          product = response.result;
        }

        if (product) {
          const newProduct: Product = {
            productId: product.productId ?? product.ProductId,
            productName: product.productName ?? product.ProductName,
            barcode: product.barcode ?? product.Barcode,
            price: Number(product.price ?? product.Price),
          };

          // Masukkan produk ke dalam array
          this.products = [newProduct];

          console.log('Product berhasil ditemukan:', newProduct);
        } else {
          console.error('Product tidak ditemukan');
        }
      },

      error: (err: any) => {
        console.error('Error GetProduct:', err);
      },
    });
  }

  //products: Product[] = [];

  getProducts(): void {
    this.authService.getProducts().subscribe({
      next: (response: any) => {
        console.log('Response GetProducts:', response);

        let data = response;

        if (!Array.isArray(data)) {
          data = response.data ?? response.result ?? [];
        }

        this.products = data.map((item: any) => ({
          productId: item.productId ?? item.ProductId,

          productName: item.productName ?? item.ProductName,

          barcode: item.barcode ?? item.Barcode,

          price: Number(item.price ?? item.Price),
        }));

        console.log('Daftar Produk:', this.products);
      },

      error: (err: any) => {
        console.error('Error GetProducts:', err);
      },
    });
  }

  get filteredProducts(): Product[] {
  const keyword = (this.searchProduct ?? '').toLowerCase();

  return (this.products ?? []).filter(product => {
    const productName = (product.productName ?? '').toLowerCase();
    const productId = (product.productId ?? '').toLowerCase();
    const barcode = (product.barcode ?? '').toLowerCase();

    return (
      productName.includes(keyword) ||
      productId.includes(keyword) ||
      barcode.includes(keyword)
    );
  });
}


 /*
  get filteredProducts(): Product[] {
    const search = (this.searchProduct ?? '').toLowerCase();

    if (!search) {
      return [];
    }

     return this.products.filter(product =>
    (product.productName ?? '').toLowerCase().includes(search)
  );
  }
  */
  // Set Transaction Date
  setTransactionDate(): void {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    this.transactionDate = `${year}-${month}-${day}`;
  }
  // Add Product to Cart
  addProduct(product: Product): void {
    const existing = this.orderDetails.find((x) => x.productId === product.productId);

    if (existing) {
      existing.quantity++;

      this.updateQuantity(existing);
    } else {
      this.orderDetails.push({
        productId: product.productId,

        productName: product.productName,

        price: product.price,

        quantity: 1,

        subtotal: product.price,
      });
    }

    this.searchProduct = '';
  }

  // Update Quantity
  updateQuantity(item: OrderDetail): void {
    if (item.quantity < 1) {
      item.quantity = 1;
    }

    item.subtotal = item.price * item.quantity;
  }

  // Remove Product
  removeProduct(index: number): void {
    this.orderDetails.splice(index, 1);
  }

  // Calculate Total
  get totalAmount(): number {
    return this.orderDetails.reduce((total, item) => total + item.subtotal, 0);
  }

  // Calculate Change
  get change(): number {
    return Math.max(0, this.amountPaid - this.totalAmount);
  }

  // Save Transaction
  saveTransaction(): void {
    if (!this.customerId) {
      alert('Silakan pilih customer.');
      return;
    }

    if (this.orderDetails.length === 0) {
      alert('Silakan pilih produk terlebih dahulu.');
      return;
    }

    if (this.amountPaid < this.totalAmount) {
      alert('Jumlah pembayaran masih kurang.');
      return;
    }

    const order = {
      invoiceNumber: this.invoiceNumber,

      customerId: this.customerId,

      transactionDate: this.transactionDate,

      totalAmount: this.totalAmount,

      discount: 0,

      discountAmount: 0,

      vatRate: 0,

      vatAmount: 0,

      grandTotal: this.totalAmount,

      paymentMethod: this.paymentMethod,

      paymentStatus: 'Paid',

      orderStatus: 'Completed',

      isActive: true,

      orderDetails: this.orderDetails.map((item) => ({
        productId: item.productId,

        quantity: item.quantity,

        unitPrice: item.price,

        subTotal: item.subtotal,

        isActive: true,
      })),
    };

    console.log('Order Payload:', order);

    this.http
      .post(this.apiUrl, order, {
        withCredentials: true,
      })
      .subscribe({
        next: (response) => {
          alert('Transaksi berhasil disimpan.');

          console.log('Response:', response);

          this.resetForm();
        },

        error: (error) => {
          console.error('Error:', error);

          alert('Gagal menyimpan transaksi.');
        },
      });
  }

  // Reset Form
  resetForm(): void {
    this.orderDetails = [];

    this.customerId = '';

    this.amountPaid = 0;

    this.paymentMethod = 'Cash';

    this.generateInvoiceNumber();

    this.setTransactionDate();
  }

  // Cancel Transaction
  cancelTransaction(): void {
    if (confirm('Batalkan transaksi ini?')) {
      this.resetForm();
    }
  }
}
