import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  joined: string;
  status: 'Active' | 'Inactive';
}

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  private apiUrl = 'http://localhost:5218/api/Customer';

  constructor(private http: HttpClient) {}

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(this.apiUrl);
  }

  createCustomer(
    customer: Omit<Customer, 'id'>
  ): Observable<Customer> {
    return this.http.post<Customer>(
      this.apiUrl,
      customer
    );
  }

  updateCustomer(
    id: number,
    customer: Partial<Customer>
  ): Observable<Customer> {
    return this.http.put<Customer>(
      `${this.apiUrl}/${id}`,
      customer
    );
  }

  deleteCustomer(
    id: number
  ): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`
    );
  }

}