import { OrderService } from '../order.service';
import { CustomerService } from '../customer.service';
import { ProductService } from '../product.service';

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Order {
  id: string;
  customer: string;
  customerId: string;
  product: string;
  productId: number;
  date: string;
  amount: number;
  quantity: number;
  total: number;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  joined: string;
  status: 'Active' | 'Inactive';
}

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class Orders implements OnInit {

  orders: Order[] = [];
  customers: Customer[] = [];
  products: Product[] = [];

  searchTerm = '';
  statusFilter = 'All';

  showModal = false;
  editingOrder: Order | null = null;

  currency = 'NPR';

  orderForm = {
    customer: '',
    customerId: '',
    product: '',
    productId: 0,
    amount: 0,
    quantity: 1,
    total: 0,
    status: 'Pending' as 'Completed' | 'Pending' | 'Cancelled'
  };

  newCustomerPhone = '';
  newCustomerEmail = '';

  private dbCustomerIds: { [name: string]: number } = {};

  constructor(
    private orderService: OrderService,
    private customerService: CustomerService,
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadCurrency();

    window.addEventListener('currencyUpdated', () => {
      this.loadCurrency();
      this.cdr.detectChanges();
    });

    this.loadCustomers();
  }

  // =========================================================
  // LOAD CUSTOMERS
  // =========================================================

  loadCustomers(): void {

    console.log('Loading customers from API...');

    this.customerService.getCustomers().subscribe({

      next: (apiCustomers) => {

        console.log(
          'CUSTOMERS LOADED FROM DATABASE:',
          JSON.stringify(apiCustomers, null, 2)
        );

        this.dbCustomerIds = {};

        this.customers = apiCustomers.map((customer) => {

          const customerId = Number(customer.id);
          const customerName = customer.name || '';

          this.dbCustomerIds[
            customerName.trim().toLowerCase()
          ] = customerId;

          return {
            id: String(customerId),
            name: customerName,
            phone: customer.phone || '',
            email: customer.email || '',
            joined: customer.joined || '',
            status: customer.status
          };
        });

        localStorage.setItem(
          'customers',
          JSON.stringify(this.customers)
        );

        console.log(
          'CUSTOMERS AFTER MAPPING:',
          JSON.stringify(this.customers, null, 2)
        );

        this.loadProducts();
        this.loadOrders();
      },

      error: (error) => {

        console.error(
          'Could not load customers from database:',
          error
        );

        const storedCustomers =
          localStorage.getItem('customers');

        if (storedCustomers) {

          try {
            this.customers =
              JSON.parse(storedCustomers);
          } catch {
            this.customers = [];
          }
        }

        this.loadProducts();
        this.loadOrders();
      }
    });
  }

  // =========================================================
  // LOAD PRODUCTS
  // =========================================================

  loadProducts(): void {

    console.log(
      'Loading products from database for Orders...'
    );

    this.productService.getProducts().subscribe({

      next: (apiProducts: any[]) => {

        console.log(
          'PRODUCT API DATA FOR ORDERS:',
          JSON.stringify(apiProducts, null, 2)
        );

        this.products = apiProducts.map(
          (product: any) => {

            const databaseId = Number(
              product.id ??
              product.Id
            );

            const productName =
              product.name ??
              product.Name ??
              '';

            const productPrice = Number(
              product.price ??
              product.Price ??
              0
            );

            const productStock = Number(
              product.stock ??
              product.Stock ??
              0
            );

            return {
              id: databaseId,
              name: productName,
              sku:
                product.sku ??
                product.SKU ??
                '',
              category:
                product.category ??
                product.Category ??
                'General',
              price: productPrice,
              stock: productStock
            };
          }
        );

        console.log(
          'PRODUCTS LOADED FOR ORDERS:',
          JSON.stringify(this.products, null, 2)
        );

        localStorage.setItem(
          'business_products',
          JSON.stringify(this.products)
        );

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Could not load products from database:',
          error
        );

        const storedProducts =
          localStorage.getItem('business_products');

        if (storedProducts) {

          try {

            const parsedProducts =
              JSON.parse(storedProducts);

            this.products =
              parsedProducts.map(
                (product: any) => {

                  return {
                    id: Number(
                      product.id ??
                      product.Id
                    ),
                    name:
                      product.name ??
                      product.Name ??
                      '',
                    sku:
                      product.sku ??
                      product.SKU ??
                      '',
                    category:
                      product.category ??
                      product.Category ??
                      'General',
                    price: Number(
                      product.price ??
                      product.Price ??
                      0
                    ),
                    stock: Number(
                      product.stock ??
                      product.Stock ??
                      0
                    )
                  };
                }
              );

          } catch {
            this.products = [];
          }
        }

        this.cdr.detectChanges();
      }
    });
  }

  // =========================================================
  // LOAD ORDERS
  // =========================================================

  loadOrders(): void {

    console.log(
      'Loading orders from API...'
    );

    this.orderService.getOrders().subscribe({

      next: (apiOrders: any[]) => {

        console.log(
          'ORDER API DATA:',
          JSON.stringify(apiOrders, null, 2)
        );

        const mappedOrders: Order[] = apiOrders.map(
          (order: any) => {

            const customer =
              this.customers.find(
                c =>
                  Number(c.id) ===
                  Number(order.customerId)
              );

            const productId =
              Number(
                order.productId ??
                order.ProductId ??
                0
              );

            const productName =
              order.productName ??
              order.ProductName ??
              '';

            const quantity =
              Number(
                order.quantity ??
                order.Quantity ??
                0
              );

            const price =
              Number(
                order.price ??
                order.Price ??
                0
              );

            const total =
              Number(
                order.total ??
                order.Total ??
                0
              );

            return {

              id:
                String(
                  order.id ??
                  order.Id
                ),

              customer:
                customer
                  ? customer.name
                  : 'Unknown Customer',

              customerId:
                String(
                  order.customerId ??
                  order.CustomerId
                ),

              product:
                productName,

              productId:
                productId,

              date:
                this.formatOrderDate(
                  order.orderDate ??
                  order.OrderDate
                ),

              amount:
                price > 0
                  ? price
                  : (
                      quantity > 0
                        ? total / quantity
                        : total
                    ),

              quantity:
                quantity,

              total:
                total,

              status:
                this.normalizeStatus(
                  order.status ??
                  order.Status
                )
            };
          }
        );

        this.orders =
          mappedOrders;

        this.saveToStorage();

        this.cdr.detectChanges();

        console.log(
          'ORDERS AFTER MAPPING:',
          JSON.stringify(
            this.orders,
            null,
            2
          )
        );

        console.log(
          'TOTAL ORDERS IN FRONTEND:',
          this.orders.length
        );

        console.log(
          'FILTERED ORDERS:',
          this.filteredOrders
        );
      },

      error: (error) => {

        console.error(
          'Could not load orders from database:',
          error
        );

        const storedOrders =
          localStorage.getItem('orders');

        if (storedOrders) {

          try {

            this.orders =
              JSON.parse(
                storedOrders
              );

          } catch {

            this.orders = [];
          }
        }

        this.cdr.detectChanges();
      }
    });
  }

  // =========================================================
  // CURRENCY
  // =========================================================

  loadCurrency(): void {

    const settings =
      localStorage.getItem(
        'business_settings'
      );

    if (settings) {

      try {

        const parsed =
          JSON.parse(settings);

        this.currency =
          parsed.currency ||
          'NPR';

      } catch {

        this.currency = 'NPR';
      }
    }
  }

  getCurrencySymbol(): string {

    const symbols: {
      [key: string]: string
    } = {

      NPR: 'Rs.',
      USD: '$',
      INR: '₹',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CNY: '¥',
      AUD: 'A$',
      CAD: 'C$',
      CHF: 'CHF'
    };

    return (
      symbols[this.currency] ||
      'Rs.'
    );
  }

  formatCurrency(
    amount: number
  ): string {

    return `${this.getCurrencySymbol()} ${amount.toLocaleString(
      'en-IN',
      {
        maximumFractionDigits: 0
      }
    )}`;
  }

  // =========================================================
  // FILTERED ORDERS
  // =========================================================

  get filteredOrders(): Order[] {

    return this.orders.filter(
      order => {

        const search =
          this.searchTerm
            .toLowerCase()
            .trim();

        const matchesSearch =
          !search ||
          order.id
            .toLowerCase()
            .includes(search) ||
          order.customer
            .toLowerCase()
            .includes(search) ||
          order.product
            .toLowerCase()
            .includes(search);

        const matchesStatus =
          this.statusFilter === 'All' ||
          order.status ===
          this.statusFilter;

        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );
  }

  get completedOrders(): number {

    return this.orders.filter(
      order =>
        order.status ===
        'Completed'
    ).length;
  }

  get pendingOrders(): number {

    return this.orders.filter(
      order =>
        order.status ===
        'Pending'
    ).length;
  }

  get totalSales(): number {

    return this.orders
      .filter(
        order =>
          order.status !==
          'Cancelled'
      )
      .reduce(
        (sum, order) =>
          sum +
          Number(order.total),
        0
      );
  }

  // =========================================================
  // ADD ORDER
  // =========================================================

  openAddOrder(): void {

    this.editingOrder = null;

    this.orderForm = {

      customer: '',
      customerId: '',
      product: '',
      productId: 0,
      amount: 0,
      quantity: 1,
      total: 0,
      status: 'Pending'
    };

    this.newCustomerPhone = '';
    this.newCustomerEmail = '';

    this.showModal = true;

    this.cdr.detectChanges();
  }

  closeModal(): void {

    this.showModal = false;
    this.editingOrder = null;
  }

  // =========================================================
  // PRODUCT CHANGE
  // =========================================================

  onProductChange(): void {

    const productName =
      this.orderForm.product
        .trim()
        .toLowerCase();

    const selectedProduct =
      this.products.find(
        (product: Product) =>
          product.name
            .trim()
            .toLowerCase() ===
          productName
      );

    console.log(
      'SELECTED PRODUCT:',
      selectedProduct
    );

    if (!selectedProduct) {

      this.orderForm.productId = 0;
      this.orderForm.amount = 0;
      this.orderForm.total = 0;

      console.error(
        'PRODUCT NOT FOUND:',
        this.orderForm.product
      );

      return;
    }

    const databaseProductId =
      Number(
        selectedProduct.id
      );

    if (
      !databaseProductId ||
      isNaN(databaseProductId)
    ) {

      this.orderForm.productId = 0;

      alert(
        'This product does not have a valid database ID.'
      );

      return;
    }

    this.orderForm.product =
      selectedProduct.name;

    this.orderForm.productId =
      databaseProductId;

    this.orderForm.amount =
      Number(
        selectedProduct.price
      );

    this.orderForm.total =
      Number(
        selectedProduct.price
      ) *
      Number(
        this.orderForm.quantity
      );

    console.log(
      'PRODUCT ID SELECTED:',
      this.orderForm.productId
    );
  }

  calculateTotal(): void {

    this.orderForm.total =
      Number(
        this.orderForm.amount
      ) *
      Number(
        this.orderForm.quantity
      );
  }

  // =========================================================
  // CUSTOMER CHANGE
  // =========================================================

  onCustomerChange(): void {

    const customerName =
      this.orderForm.customer
        .trim()
        .toLowerCase();

    const selectedCustomer =
      this.customers.find(
        (customer: Customer) =>
          customer.name
            .trim()
            .toLowerCase() ===
          customerName
      );

    if (selectedCustomer) {

      this.orderForm.customerId =
        selectedCustomer.id;

      this.newCustomerPhone =
        selectedCustomer.phone || '';

      this.newCustomerEmail =
        selectedCustomer.email || '';

      console.log(
        'EXISTING CUSTOMER SELECTED:',
        selectedCustomer
      );

      console.log(
        'CUSTOMER PHONE:',
        this.newCustomerPhone
      );

      console.log(
        'CUSTOMER EMAIL:',
        this.newCustomerEmail
      );

    } else {

      this.orderForm.customerId = '';

      this.newCustomerPhone = '';
      this.newCustomerEmail = '';

      console.log(
        'NEW CUSTOMER - PHONE AND EMAIL CLEARED'
      );
    }

    this.cdr.detectChanges();
  }

  // =========================================================
  // SAVE / UPDATE ORDER
  // =========================================================

  saveOrder(): void {

    if (
      !this.orderForm.customer.trim()
    ) {

      alert(
        'Please enter customer name.'
      );

      return;
    }

    const phone =
      this.newCustomerPhone.trim();

    if (!phone) {

      alert(
        'Phone number is required.'
      );

      return;
    }

    const phonePattern =
      /^[0-9+()\-\s]+$/;

    if (
      !phonePattern.test(phone)
    ) {

      alert(
        'Please enter a valid phone number.'
      );

      return;
    }

    if (
      !this.orderForm.product.trim()
    ) {

      alert(
        'Please select a product.'
      );

      return;
    }

    if (
      Number(
        this.orderForm.quantity
      ) <= 0
    ) {

      alert(
        'Quantity must be greater than 0.'
      );

      return;
    }

    this.calculateTotal();

    const customerName =
      this.orderForm.customer.trim();

    const customerKey =
      customerName.toLowerCase();

    const existingCustomer =
      this.customers.find(
        customer =>
          customer.name
            .trim()
            .toLowerCase() ===
          customerKey
      );

    const databaseCustomerId =
      existingCustomer
        ? Number(existingCustomer.id)
        : 0;

    console.log(
      'CUSTOMER ENTERED:',
      customerName
    );

    console.log(
      'EXISTING CUSTOMER:',
      existingCustomer
    );

    console.log(
      'CUSTOMER DATABASE ID:',
      databaseCustomerId
    );

    const productName =
      this.orderForm.product
        .trim()
        .toLowerCase();

    const product =
      this.products.find(
        (p: Product) =>
          p.name
            .trim()
            .toLowerCase() ===
          productName
      );

    if (!product) {

      alert(
        'Product not found.'
      );

      console.error(
        'PRODUCT NOT FOUND BEFORE SAVE:',
        this.orderForm.product
      );

      return;
    }

    const databaseProductId =
      Number(
        product.id
      );

    console.log(
      'PRODUCT OBJECT BEFORE SAVE:',
      product
    );

    console.log(
      'FINAL DATABASE PRODUCT ID:',
      databaseProductId
    );

    if (
      !databaseProductId ||
      isNaN(databaseProductId)
    ) {

      alert(
        'Invalid product database ID. Please refresh the page and try again.'
      );

      return;
    }

    const quantity =
      Number(
        this.orderForm.quantity
      );

    if (
      !this.editingOrder &&
      this.orderForm.status !==
        'Cancelled' &&
      quantity > product.stock
    ) {

      alert(
        `Only ${product.stock} item(s) available in stock.`
      );

      return;
    }

    // =======================================================
    // UPDATE EXISTING ORDER
    // =======================================================

    if (this.editingOrder) {

      const oldOrder =
        this.editingOrder;

      const databaseOrder = {

        customerId:
          databaseCustomerId,

        orderDate:
          new Date().toISOString(),

        status:
          this.orderForm.status,

        productId:
          databaseProductId,

        total:
          this.orderForm.total,

        quantity:
          quantity
      };

      console.log(
        'UPDATE ORDER REQUEST:',
        databaseOrder
      );

      this.orderService
        .updateOrder(
          Number(oldOrder.id),
          databaseOrder
        )
        .subscribe({

          next: (savedOrder) => {

            console.log(
              'ORDER UPDATED IN DATABASE:',
              savedOrder
            );

            this.loadProducts();
            this.loadCustomers();
            this.loadOrders();

            this.closeModal();

            this.cdr.detectChanges();

            alert(
              'Order updated successfully!'
            );
          },

          error: (error) => {

            console.error(
              'Could not update order:',
              error
            );

            console.error(
              'UPDATE ERROR STATUS:',
              error.status
            );

            console.error(
              'UPDATE ERROR RESPONSE:',
              error.error
            );

            alert(
              error.error ||
              'Could not update order in database.'
            );
          }
        });

      return;
    }

    // =======================================================
    // CREATE NEW ORDER
    // =======================================================

    const databaseOrder = {

      customerId:
        databaseCustomerId,

      customerName:
        customerName,

      customerPhone:
        phone,

      customerEmail:
        this.newCustomerEmail.trim(),

      orderDate:
        new Date().toISOString(),

      status:
        this.orderForm.status,

      productId:
        databaseProductId,

      quantity:
        quantity
    };

    console.log(
      'FINAL ORDER REQUEST:',
      databaseOrder
    );

    console.log(
      'SENDING ORDER TO DATABASE:',
      databaseOrder
    );

    this.orderService
      .addOrder(
        databaseOrder
      )
      .subscribe({

        next: (savedOrder) => {

          console.log(
            'ORDER SAVED SUCCESSFULLY:',
            savedOrder
          );

          this.loadCustomers();
          this.loadProducts();

          this.closeModal();

          this.cdr.detectChanges();

          alert(
            'Order created successfully!'
          );
        },

        error: (error) => {

          console.error(
            'Could not save order:',
            error
          );

          console.error(
            'BACKEND ERROR STATUS:',
            error.status
          );

          console.error(
            'BACKEND ERROR RESPONSE:',
            error.error
          );

          alert(
            error.error ||
            'Could not save order to database.'
          );
        }
      });
  }

  // =========================================================
  // DELETE ORDER
  // =========================================================

  deleteOrder(order: Order): void {

    console.log(
      'DELETE BUTTON CLICKED:',
      order
    );

    console.log(
      'ORDER ID TO DELETE:',
      order.id
    );

    if (
      !confirm(
        'Are you sure you want to delete this order?'
      )
    ) {

      console.log(
        'DELETE CANCELLED BY USER'
      );

      return;
    }

    const orderId =
      Number(order.id);

    if (
      !orderId ||
      isNaN(orderId)
    ) {

      console.error(
        'INVALID ORDER ID:',
        order.id
      );

      alert(
        'Invalid order ID.'
      );

      return;
    }

    console.log(
      'SENDING DELETE REQUEST TO DATABASE:',
      orderId
    );

    this.orderService
      .deleteOrder(
        orderId
      )
      .subscribe({

        next: () => {

          console.log(
            'ORDER DELETE REQUEST SUCCESSFUL:',
            orderId
          );

          // =================================================
          // IMPORTANT FIX
          // Remove the deleted order immediately
          // from the frontend array.
          // =================================================

          this.orders =
            this.orders.filter(
              existingOrder =>
                Number(existingOrder.id) !==
                orderId
            );

          console.log(
            'ORDERS AFTER FRONTEND DELETE:',
            this.orders
          );

          console.log(
            'TOTAL ORDERS AFTER FRONTEND DELETE:',
            this.orders.length
          );

          // =================================================
          // UPDATE LOCAL STORAGE
          // =================================================

          this.saveToStorage();

          // =================================================
          // REFRESH PRODUCTS
          // This keeps restored stock correct.
          // =================================================

          this.loadProducts();

          // =================================================
          // REFRESH ORDERS FROM DATABASE
          // =================================================

          this.loadOrders();

          // =================================================
          // FORCE UI REFRESH
          // =================================================

          this.cdr.detectChanges();

          alert(
            'Order deleted successfully!'
          );
        },

        error: (error) => {

          console.error(
            'DELETE REQUEST FAILED'
          );

          console.error(
            'DELETE ERROR STATUS:',
            error.status
          );

          console.error(
            'DELETE ERROR RESPONSE:',
            error.error
          );

          console.error(
            'DELETE FULL ERROR:',
            error
          );

          alert(
            error.error ||
            'Could not delete order from database.'
          );
        }
      });
  }

  // =========================================================
  // EDIT ORDER
  // =========================================================

  editOrder(
    order: Order
  ): void {

    this.editingOrder =
      order;

    this.orderForm = {

      customer:
        order.customer,

      customerId:
        order.customerId,

      product:
        order.product,

      productId:
        order.productId,

      amount:
        order.amount,

      quantity:
        order.quantity,

      total:
        order.total,

      status:
        order.status
    };

    const selectedCustomer =
      this.customers.find(
        customer =>
          Number(customer.id) ===
          Number(order.customerId)
      );

    if (selectedCustomer) {

      this.newCustomerPhone =
        selectedCustomer.phone || '';

      this.newCustomerEmail =
        selectedCustomer.email || '';

    } else {

      this.newCustomerPhone = '';
      this.newCustomerEmail = '';
    }

    this.showModal = true;

    this.cdr.detectChanges();
  }

  // =========================================================
  // SAVE ORDERS TO LOCAL STORAGE
  // =========================================================

  saveToStorage(): void {

    localStorage.setItem(
      'orders',
      JSON.stringify(
        this.orders
      )
    );

    window.dispatchEvent(
      new Event(
        'ordersUpdated'
      )
    );
  }

  // =========================================================
  // SAVE PRODUCTS
  // =========================================================

  saveProducts(): void {

    localStorage.setItem(
      'business_products',
      JSON.stringify(
        this.products
      )
    );

    window.dispatchEvent(
      new Event(
        'productsUpdated'
      )
    );
  }

  // =========================================================
  // DATE
  // =========================================================

  getToday(): string {

    const date =
      new Date();

    return date.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }
    );
  }

  formatOrderDate(
    date: string
  ): string {

    if (!date) {

      return this.getToday();
    }

    const parsed =
      new Date(date);

    if (
      isNaN(
        parsed.getTime()
      )
    ) {

      return this.getToday();
    }

    return parsed.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }
    );
  }

  // =========================================================
  // STATUS
  // =========================================================

  normalizeStatus(
    status: string
  ): 'Completed' | 'Pending' | 'Cancelled' {

    if (
      status ===
      'Completed'
    ) {

      return 'Completed';
    }

    if (
      status ===
      'Cancelled'
    ) {

      return 'Cancelled';
    }

    return 'Pending';
  }
}