
import { CustomerService } from '../customer.service';
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  joined: string;
  status: 'Active' | 'Inactive';
}

interface Order {
  id: string;
  customer: string;
  customerId: string;
  product: string;
  date: string;
  amount: number;
  quantity: number;
  total: number;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.html',
  styleUrl: './customers.css'
})
export class Customers implements OnInit, OnDestroy {

  constructor(
    private customerService: CustomerService,
    private cdr: ChangeDetectorRef
  ) {}

  customers: Customer[] = [];
  orders: Order[] = [];

  searchText = '';
  statusFilter = 'All';

  showModal = false;
  editingCustomer: Customer | null = null;

  customerForm = {
    name: '',
    phone: '',
    email: '',
    status: 'Active' as 'Active' | 'Inactive'
  };


  ngOnInit(): void {

    this.loadCustomers();
    this.loadOrders();

    window.addEventListener(
      'ordersUpdated',
      this.ordersUpdatedHandler
    );

    window.addEventListener(
      'customersUpdated',
      this.customersUpdatedHandler
    );

  }


  ngOnDestroy(): void {

    window.removeEventListener(
      'ordersUpdated',
      this.ordersUpdatedHandler
    );

    window.removeEventListener(
      'customersUpdated',
      this.customersUpdatedHandler
    );

  }


  private ordersUpdatedHandler = (): void => {

    this.loadOrders();

  };


  private customersUpdatedHandler = (): void => {

    this.loadCustomers();

  };


  private loadCustomers(): void {

    console.log('Loading customers from API...');

    this.customerService.getCustomers().subscribe({

      next: (data) => {

        console.log('CUSTOMER API DATA:', data);
        console.log('CUSTOMER API COUNT:', data.length);

        this.customers = data.map(customer => ({

          id: String(customer.id),

          name: customer.name,

          phone: customer.phone || '',

          email: customer.email || '',

          joined: customer.joined
            ? new Date(customer.joined).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })
            : '',

          status:
            customer.status === 'Inactive'
              ? 'Inactive'
              : 'Active'

        }));

        console.log(
          'CUSTOMERS AFTER MAPPING:',
          this.customers
        );

        console.log(
          'CUSTOMERS COUNT AFTER MAPPING:',
          this.customers.length
        );

        this.cdr.detectChanges();

        console.log(
          'CUSTOMERS FINAL:',
          JSON.stringify(this.customers)
        );

        console.log(
          'FILTERED FINAL:',
          JSON.stringify(this.filteredCustomers)
        );

      },

      error: (error) => {

        console.error(
          'Could not load customers from API:',
          error
        );

      }

    });

  }


  private loadOrders(): void {

    const savedOrders = localStorage.getItem('orders');

    if (savedOrders) {

      this.orders = JSON.parse(savedOrders);

    } else {

      this.orders = [];

    }

  }


  get filteredCustomers(): Customer[] {

    const search = this.searchText.trim().toLowerCase();

    return this.customers.filter(customer => {

      const matchesSearch =
        !search ||
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.phone.includes(search);

      const matchesStatus =
        this.statusFilter === 'All' ||
        customer.status === this.statusFilter;

      return matchesSearch && matchesStatus;

    });

  }


  get activeCustomers(): number {

    return this.customers.filter(
      customer => customer.status === 'Active'
    ).length;

  }


  get newCustomers(): number {

    return this.customers.filter(
      customer => customer.joined.includes('Nov 2026')
    ).length;

  }


  getOrderCount(customerId: string): number {

    return this.orders.filter(
      order => order.customerId === customerId
    ).length;

  }


  getCustomerSpending(customerId: string): number {

    return this.orders
      .filter(
        order =>
          order.customerId === customerId &&
          order.status !== 'Cancelled'
      )
      .reduce(
        (total, order) =>
          total + Number(order.total ?? order.amount ?? 0),
        0
      );

  }


  formatCurrency(amount: number): string {

    return amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  }


  openAddCustomer(): void {

    this.editingCustomer = null;

    this.customerForm = {
      name: '',
      phone: '',
      email: '',
      status: 'Active'
    };

    this.showModal = true;

  }


  closeModal(): void {

    this.showModal = false;
    this.editingCustomer = null;

  }


  saveCustomer(): void {

    if (!this.customerForm.name.trim()) {

      alert('Please enter customer name.');

      return;

    }

    if (!/^\d{10}$/.test(this.customerForm.phone.trim())) {

      alert('Phone number must be exactly 10 digits.');

      return;

    }


    // EDIT EXISTING CUSTOMER
    if (this.editingCustomer) {

      const customerId =
        Number(this.editingCustomer.id);

      this.customerService.updateCustomer(
        customerId,
        {
          name: this.customerForm.name,
          phone: this.customerForm.phone,
          email: this.customerForm.email,
          status: this.customerForm.status
        }
      ).subscribe({

        next: () => {

          alert('Customer updated successfully.');

          this.closeModal();

          this.loadCustomers();

          window.dispatchEvent(
            new Event('customersUpdated')
          );

        },

        error: (error) => {

          console.error(
            'Could not update customer:',
            error
          );

          alert(
            'Could not update customer in database.'
          );

        }

      });

      return;

    }


    // ADD NEW CUSTOMER
    const newCustomer = {

      name: this.customerForm.name,

      phone: this.customerForm.phone,

      email: this.customerForm.email,

      joined: new Date().toISOString(),

      status: this.customerForm.status

    };


    this.customerService
      .createCustomer(newCustomer)
      .subscribe({

        next: () => {

          alert('Customer added successfully.');

          this.loadCustomers();

          window.dispatchEvent(
            new Event('customersUpdated')
          );

          this.closeModal();

        },

        error: (error) => {

          console.error(
            'Could not create customer:',
            error
          );

          alert(
            'Could not add customer to database.'
          );

        }

      });

  }


  editCustomer(customer: Customer): void {

    this.editingCustomer = customer;

    this.customerForm = {

      name: customer.name,

      phone: customer.phone,

      email: customer.email,

      status: customer.status

    };

    this.showModal = true;

  }


  deleteCustomer(id: string): void {

  const confirmed = confirm(
    'Are you sure you want to delete this customer?'
  );

  if (!confirmed) {
    return;
  }

  const customerId = Number(id);

  if (!customerId || isNaN(customerId)) {
    alert('Invalid customer ID.');
    return;
  }

  console.log(
    'SENDING CUSTOMER DELETE REQUEST TO DATABASE:',
    customerId
  );

  this.customerService
    .deleteCustomer(customerId)
    .subscribe({

      next: () => {

        console.log(
          'CUSTOMER DELETE SUCCESS:',
          customerId
        );

        // REMOVE CUSTOMER FROM FRONTEND IMMEDIATELY
        this.customers =
          this.customers.filter(
            customer =>
              Number(customer.id) !== customerId
          );

        this.cdr.detectChanges();

        alert(
          'Customer deleted successfully.'
        );

        // VERIFY WITH BACKEND
        this.loadCustomers();

      },

      error: (error) => {

        console.error(
          'CUSTOMER DELETE FAILED:',
          error
        );

        console.error(
          'DELETE STATUS:',
          error.status
        );

        console.error(
          'DELETE RESPONSE:',
          error.error
        );

        alert(
          error.error ||
          'Could not delete customer from database.'
        );

      }

    });

}


  private generateCustomerId(): string {

    const numbers = this.customers
      .map(customer => {

        const match =
          customer.id.match(/\d+$/);

        return match
          ? Number(match[0])
          : 0;

      });


    const nextNumber =
      numbers.length > 0
        ? Math.max(...numbers) + 1
        : 1;


    return '#CUS-' +
      String(nextNumber).padStart(3, '0');

  }


  private saveToStorage(): void {

    localStorage.setItem(
      'customers',
      JSON.stringify(this.customers)
    );

  }


  private getToday(): string {

    const today = new Date();

    return today.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

  }

}