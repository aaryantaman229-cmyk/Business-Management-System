import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private apiUrl = 'http://localhost:5218/api/Employee';

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('auth_token');

    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
  }

  getEmployees() {
    return this.http.get<any[]>(
      this.apiUrl,
      this.getHeaders()
    );
  }

  addEmployee(employee: any) {
    return this.http.post(
      this.apiUrl,
      employee,
      this.getHeaders()
    );
  }

  updateEmployee(id: number, employee: any) {
    return this.http.put(
      `${this.apiUrl}/${id}`,
      employee,
      this.getHeaders()
    );
  }

  deleteEmployee(id: number) {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      this.getHeaders()
    );
  }
}