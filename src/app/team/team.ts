import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../employee.service';
import { AuthService } from '../auth.service';

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  businessId?: number;
}

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './team.html',
  styleUrl: './team.css'
})
export class Team implements OnInit {

  employees: Employee[] = [];

  showForm = false;
  editingEmployee: Employee | null = null;

  loading = false;
  saving = false;

  message = '';
  errorMessage = '';

  form = {
    name: '',
    email: '',
    password: '',
    role: 'Staff',
    isActive: true
  };

  constructor(
    private employeeService: EmployeeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {

    const user = this.authService.getUser();

    if (!user || user.role !== 'Owner') {
      this.errorMessage = 'Only the Owner can manage employees.';
      return;
    }

    this.loadEmployees();
  }

  loadEmployees(): void {

    this.loading = true;
    this.errorMessage = '';

    this.employeeService.getEmployees().subscribe({

      next: (employees) => {
        this.employees = employees;
        this.loading = false;
      },

      error: (error) => {
        console.error('Could not load employees:', error);

        this.errorMessage =
          error.error?.message ||
          'Could not load employees.';

        this.loading = false;
      }

    });
  }

  openAddForm(): void {

    this.editingEmployee = null;

    this.form = {
      name: '',
      email: '',
      password: '',
      role: 'Staff',
      isActive: true
    };

    this.message = '';
    this.errorMessage = '';

    this.showForm = true;
  }

  openEditForm(employee: Employee): void {

    this.editingEmployee = employee;

    this.form = {
      name: employee.name,
      email: employee.email,
      password: '',
      role: employee.role,
      isActive: employee.isActive
    };

    this.message = '';
    this.errorMessage = '';

    this.showForm = true;
  }

  closeForm(): void {

    this.showForm = false;
    this.editingEmployee = null;

    this.message = '';
    this.errorMessage = '';
  }

  saveEmployee(): void {

    this.message = '';
    this.errorMessage = '';

    if (!this.form.name.trim()) {
      this.errorMessage = 'Please enter employee name.';
      return;
    }

    if (!this.form.email.trim()) {
      this.errorMessage = 'Please enter employee email.';
      return;
    }

    if (!this.editingEmployee &&
        !this.form.password.trim()) {
      this.errorMessage = 'Please enter a password.';
      return;
    }

    this.saving = true;

    if (this.editingEmployee) {

      this.employeeService.updateEmployee(
        this.editingEmployee.id,
        this.form
      ).subscribe({

        next: () => {

          this.message =
            'Employee updated successfully.';

          this.saving = false;

          this.closeForm();

          this.loadEmployees();
        },

        error: (error) => {

          console.error('Update employee error:', error);

          this.errorMessage =
            error.error?.message ||
            'Could not update employee.';

          this.saving = false;
        }

      });

    } else {

      this.employeeService.addEmployee(
        this.form
      ).subscribe({

        next: () => {

          this.message =
            'Employee created successfully.';

          this.saving = false;

          this.closeForm();

          this.loadEmployees();
        },

        error: (error) => {

          console.error('Add employee error:', error);

          this.errorMessage =
            error.error?.message ||
            'Could not create employee.';

          this.saving = false;
        }

      });
    }
  }

  deleteEmployee(employee: Employee): void {

    const confirmed = confirm(
      `Delete ${employee.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.employeeService
      .deleteEmployee(employee.id)
      .subscribe({

        next: () => {

          this.message =
            'Employee deleted successfully.';

          this.loadEmployees();
        },

        error: (error) => {

          console.error('Delete employee error:', error);

          this.errorMessage =
            error.error?.message ||
            'Could not delete employee.';
        }

      });
  }

  getRoleClass(role: string): string {

    if (role === 'Manager') {
      return 'manager';
    }

    return 'staff';
  }
}