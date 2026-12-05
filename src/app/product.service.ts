import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl =
    'http://localhost:5218/api/Product';

  constructor(
    private http: HttpClient
  ) {}

  // GET ALL PRODUCTS
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(
      this.apiUrl
    );
  }

  // ADD PRODUCT
  addProduct(product: {
    name: string;
    sku: string;
    category: string;
    price: number;
    stock: number;
  }): Observable<Product> {

    return this.http.post<Product>(
      this.apiUrl,
      product
    );
  }

  // UPDATE PRODUCT
  updateProduct(
    id: number,
    product: {
      name: string;
      sku: string;
      category: string;
      price: number;
      stock: number;
    }
  ): Observable<Product> {

    return this.http.put<Product>(
      `${this.apiUrl}/${id}`,
      product
    );
  }

  // DELETE PRODUCT
  deleteProduct(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}