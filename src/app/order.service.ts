
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Order {
  id: number;
  customerId: number;
  orderDate: string;
  status: string;
  total: number;

  productId: number;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface CreateOrderRequest {
  customerId: number;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  orderDate: string;
  status: string;
  productId: number;
  quantity: number;
}

export interface UpdateOrderRequest {
  customerId: number;
  orderDate: string;
  status: string;
  total: number;
  productId: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private apiUrl =
    'http://localhost:5218/api/Order';

  constructor(
    private http: HttpClient
  ) {}

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(
      this.apiUrl
    );
  }

  addOrder(
    order: CreateOrderRequest
  ): Observable<Order> {
    return this.http.post<Order>(
      this.apiUrl,
      order
    );
  }

  updateOrder(
    id: number,
    order: UpdateOrderRequest
  ): Observable<Order> {
    return this.http.put<Order>(
      `${this.apiUrl}/${id}`,
      order
    );
  }

  deleteOrder(
    id: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
