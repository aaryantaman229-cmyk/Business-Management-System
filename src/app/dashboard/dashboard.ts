import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';

import { OrderService } from '../order.service';
import { ProductService } from '../product.service';
import { CustomerService } from '../customer.service';

import { forkJoin } from 'rxjs';


// =========================================================
// ORDER
// =========================================================

interface Order {
  id: string;

  customer: string;
  customerId: string;

  product: string;
  productId: number;

  category: string;

  date: string;

  amount: number;

  quantity?: number;

  total?: number;

  status:
    | 'Completed'
    | 'Pending'
    | 'Cancelled';
}


// =========================================================
// PRODUCT
// =========================================================

interface Product {
  id: number;

  name: string;

  sku: string;

  category: string;

  price: number;

  stock: number;
}


// =========================================================
// CUSTOMER
// =========================================================

interface Customer {
  id: string;

  name: string;

  phone: string;

  email: string;

  joined: string;

  status:
    | 'Active'
    | 'Inactive';
}


// =========================================================
// DAILY SALE
// =========================================================

interface DailySale {
  date: string;

  shortDate: string;

  amount: number;

  x: number;

  y: number;

  hasSale: boolean;
}


// =========================================================
// BUSINESS SETTINGS
// =========================================================

interface BusinessSettings {
  businessName: string;

  email: string;

  phone: string;

  address: string;

  description: string;

  currency: string;

  dateFormat: string;

  lowStockLimit: number;

  lowStockNotifications: boolean;

  orderNotifications: boolean;

  salesNotifications: boolean;
}


// =========================================================
// COMPONENT
// =========================================================

@Component({
  selector: 'app-dashboard',

  standalone: true,

  imports: [
    CommonModule,
    RouterLink
  ],

  templateUrl: './dashboard.html',

  styleUrl: './dashboard.css'
})


export class Dashboard
  implements OnInit, OnDestroy {


  // =========================================================
  // DATA
  // =========================================================

  products: Product[] = [];

  customers: Customer[] = [];

  orders: Order[] = [];


  // =========================================================
  // SALES CHART
  // =========================================================

  dailySales: DailySale[] = [];

  hoveredDay:
    DailySale | null = null;

  tooltipX = 0;

  tooltipY = 0;

  dailyChartTotal = 0;


  chartRange:
    | '1day'
    | '30days'
    | '7months'
    | 'thisYear' = '30days';


  chartTitle =
    'Last 30 Days';


  chartLabel1 =
    '30 Days Ago';


  chartLabel2 =
    '20 Days Ago';


  chartLabel3 =
    '10 Days Ago';


  chartLabel4 =
    'Today';


  // =========================================================
  // BUSINESS
  // =========================================================

  businessName =
    'Maharishi-C';


  businessLogo =
    'https://maharishicollege.edu.np/storage/setting/32950c64-0aaf-4cf9-b987-6460e1611f90.png';


  // =========================================================
  // CURRENCY
  // =========================================================

  currencySymbol =
    'Rs.';


  // =========================================================
  // SETTINGS
  // =========================================================

  settings: BusinessSettings = {

    businessName:
      'Maharishi-C',

    email:
      '',

    phone:
      '',

    address:
      '',

    description:
      '',

    currency:
      'NPR',

    dateFormat:
      'MMM DD, YYYY',

    lowStockLimit:
      5,

    lowStockNotifications:
      true,

    orderNotifications:
      true,

    salesNotifications:
      true

  };


  // =========================================================
  // EVENT HANDLER
  // =========================================================

  private storageHandler = (): void => {

    this.loadAllData();

  };


  // =========================================================
  // CONSTRUCTOR
  // =========================================================

  constructor(
    private orderService: OrderService,

    private productService: ProductService,

    private customerService: CustomerService,

    private cdr: ChangeDetectorRef,

    private authService: AuthService,

    private router: Router
  ) {}


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.loadAllData();


    window.addEventListener(
      'storage',
      this.storageHandler
    );


    window.addEventListener(
      'ordersUpdated',
      this.storageHandler
    );


    window.addEventListener(
      'settingsUpdated',
      this.storageHandler
    );


    window.addEventListener(
      'productsUpdated',
      this.storageHandler
    );


    window.addEventListener(
      'customersUpdated',
      this.storageHandler
    );

  }


  // =========================================================
  // DESTROY
  // =========================================================

  ngOnDestroy(): void {

    window.removeEventListener(
      'storage',
      this.storageHandler
    );


    window.removeEventListener(
      'ordersUpdated',
      this.storageHandler
    );


    window.removeEventListener(
      'settingsUpdated',
      this.storageHandler
    );


    window.removeEventListener(
      'productsUpdated',
      this.storageHandler
    );


    window.removeEventListener(
      'customersUpdated',
      this.storageHandler
    );

  }


  // =========================================================
  // LOGOUT
  // =========================================================

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);

  }


  // =========================================================
  // LOAD ALL DATA
  // =========================================================

  loadAllData(): void {

    this.loadSettings();


    /*
     * IMPORTANT:
     *
     * Customers and products must load first.
     * Orders are loaded only after both are ready.
     *
     * This fixes:
     *
     * Customer -> "Customer"
     *
     * Product -> wrong product/category
     */

    forkJoin({

      customers:
        this.customerService.getCustomers(),

      products:
        this.productService.getProducts()

    }).subscribe({

      next: ({
        customers,
        products
      }) => {

        // ===================================================
        // CUSTOMERS
        // ===================================================

        this.customers =
          (customers as any[]).map(
            (customer: any) => ({

              id:
                String(
                  customer.id ??
                  customer.Id ??
                  ''
                ),

              name:
                customer.name ??
                customer.Name ??
                '',

              phone:
                customer.phone ??
                customer.Phone ??
                '',

              email:
                customer.email ??
                customer.Email ??
                '',

              joined:
                customer.joined ??
                customer.Joined ??
                '',

              status:
                customer.status ??
                customer.Status ??
                'Active'

            })
          );


        // Keep localStorage synchronized.
        localStorage.setItem(
          'customers',
          JSON.stringify(this.customers)
        );


        // ===================================================
        // PRODUCTS
        // ===================================================

        this.products =
          (products as any[]).map(
            (product: any) => ({

              id:
                Number(
                  product.id ??
                  product.Id ??
                  0
                ),

              name:
                product.name ??
                product.Name ??
                'Unknown Product',

              sku:
                product.sku ??
                product.SKU ??
                product.Sku ??
                '',

              category:
                product.category ??
                product.Category ??
                'General',

              price:
                Number(
                  product.price ??
                  product.Price ??
                  0
                ),

              stock:
                Number(
                  product.stock ??
                  product.Stock ??
                  0
                )

            })
          );


        // Keep localStorage synchronized.
        localStorage.setItem(
          'business_products',
          JSON.stringify(this.products)
        );


        // ===================================================
        // NOW LOAD ORDERS
        // ===================================================

        this.loadOrders();

      },

      error: (error) => {

        console.error(
          'Could not load dashboard customers/products:',
          error
        );


        // ===================================================
        // CUSTOMER FALLBACK
        // ===================================================

        const savedCustomers =
          localStorage.getItem(
            'customers'
          );


        if (savedCustomers) {

          try {

            this.customers =
              JSON.parse(
                savedCustomers
              );

          } catch {

            this.customers = [];

          }

        } else {

          this.customers = [];

        }


        // ===================================================
        // PRODUCT FALLBACK
        // ===================================================

        const savedProducts =
          localStorage.getItem(
            'business_products'
          );


        if (savedProducts) {

          try {

            this.products =
              JSON.parse(
                savedProducts
              );

          } catch {

            this.products = [];

          }

        } else {

          this.products = [];

        }


        // Still try loading orders.
        this.loadOrders();

      }

    });

  }


  // =========================================================
  // LOAD ORDERS
  // =========================================================

  loadOrders(): void {

    this.orderService
      .getOrders()
      .subscribe({

        next: (
          apiOrders: any[]
        ) => {

          this.orders =
            apiOrders.map(
              (
                order: any
              ) => {


                // ===========================================
                // CUSTOMER ID
                // ===========================================

                const customerId =
                  Number(
                    order.customerId ??
                    order.CustomerId ??
                    0
                  );


                // ===========================================
                // FIND CUSTOMER
                // ===========================================

                const customer =
                  this.customers.find(
                    (
                      item: Customer
                    ) =>
                      Number(item.id) ===
                      customerId
                  );


                // ===========================================
                // PRODUCT ID
                // ===========================================

                const productId =
                  Number(
                    order.productId ??
                    order.ProductId ??
                    0
                  );


                // ===========================================
                // FIND PRODUCT
                // ===========================================

                const product =
                  this.products.find(
                    (
                      item: Product
                    ) =>
                      Number(item.id) ===
                      productId
                  );


                // ===========================================
                // PRODUCT NAME
                // ===========================================

                const productName =
                  order.productName ??
                  order.ProductName ??
                  order.product ??
                  order.Product ??
                  product?.name ??
                  'Unknown Product';


                // ===========================================
                // CATEGORY
                // ===========================================

                const category =
                  product?.category ??
                  order.category ??
                  order.Category ??
                  'General';


                // ===========================================
                // TOTAL
                // ===========================================

                const total =
                  Number(
                    order.total ??
                    order.Total ??
                    order.amount ??
                    order.Amount ??
                    0
                  );


                // ===========================================
                // RAW DATE
                // ===========================================

                const rawDate =
                  order.orderDate ??
                  order.OrderDate ??
                  order.date ??
                  order.Date ??
                  '';


                // ===========================================
                // FINAL ORDER
                // ===========================================

                return {

                  id:
                    String(
                      order.id ??
                      order.Id
                    ),


                  customerId:
                    String(
                      customerId
                    ),


                  customer:
                    customer?.name ??
                    order.customerName ??
                    order.CustomerName ??
                    order.customer ??
                    order.Customer ??
                    'Customer',


                  productId:
                    productId,


                  product:
                    productName,


                  category:
                    category,


                  date:
                    this.formatOrderDate(
                      rawDate
                    ),


                  amount:
                    total,


                  quantity:
                    Number(
                      order.quantity ??
                      order.Quantity ??
                      1
                    ),


                  total:
                    total,


                  status:
                    this.normalizeStatus(
                      order.status ??
                      order.Status
                    )

                } as Order;

              }
            );


          // =================================================
          // CHART
          // =================================================

          this.calculateChartData();


          this.cdr.detectChanges();


          // Debug information
          console.log(
            'DASHBOARD CUSTOMERS:',
            this.customers
          );

          console.log(
            'DASHBOARD PRODUCTS:',
            this.products
          );

          console.log(
            'DASHBOARD ORDERS:',
            this.orders
          );

        },

        error: (
          error
        ) => {

          console.error(
            'Could not load dashboard orders:',
            error
          );


          this.orders = [];

          this.dailySales = [];

          this.dailyChartTotal = 0;


          this.cdr.detectChanges();

        }

      });

  }


  // =========================================================
  // LOAD SETTINGS
  // =========================================================

  loadSettings(): void {

    const saved =
      localStorage.getItem(
        'business_settings'
      );


    if (saved) {

      try {

        this.settings = {

          ...this.settings,

          ...JSON.parse(
            saved
          )

        };

      } catch {

        // Keep defaults.

      }

    }


    this.businessName =
      this.settings.businessName ||
      'Maharishi-C';


    this.currencySymbol =
      this.getCurrencySymbol(
        this.settings.currency
      );


    const savedLogo =
      localStorage.getItem(
        'business_logo'
      );


    this.businessLogo =
      savedLogo ||
      'https://maharishicollege.edu.np/storage/setting/32950c64-0aaf-4cf9-b987-6460e1611f90.png';

  }


  // =========================================================
  // CURRENCY SYMBOL
  // =========================================================

  getCurrencySymbol(
    currency: string
  ): string {

    switch (currency) {

      case 'USD':
        return '$';

      case 'EUR':
        return '€';

      case 'GBP':
        return '£';

      case 'INR':
        return '₹';

      case 'NPR':
        return 'Rs.';

      case 'JPY':
        return '¥';

      case 'CNY':
        return '¥';

      case 'AUD':
        return 'A$';

      case 'CAD':
        return 'C$';

      case 'CHF':
        return 'CHF';

      default:
        return currency || 'Rs.';

    }

  }


  // =========================================================
  // CONVERT CURRENCY
  // =========================================================

  convertCurrency(
    amount: number
  ): number {

    switch (
      this.settings.currency
    ) {

      case 'NPR':
        return amount;

      case 'USD':
        return amount / 145;

      case 'EUR':
        return amount / 170;

      case 'GBP':
        return amount / 193;

      case 'INR':
        return amount / 1.60;

      case 'JPY':
        return amount / 0.92;

      case 'CNY':
        return amount / 20;

      case 'AUD':
        return amount / 95;

      case 'CAD':
        return amount / 105;

      case 'CHF':
        return amount / 185;

      default:
        return amount;

    }

  }


  // =========================================================
  // FORMAT CURRENCY
  // =========================================================

  formatCurrency(
    amount: number
  ): string {

    const convertedAmount =
      this.convertCurrency(
        Number(amount) || 0
      );


    return (

      this.currencySymbol +
      ' ' +
      convertedAmount.toLocaleString(
        'en-IN',
        {
          maximumFractionDigits:
            0
        }
      )

    );

  }


  // =========================================================
  // CHANGE CHART RANGE
  // =========================================================

  changeChartRange(
    event: Event
  ): void {

    const select =
      event.target as HTMLSelectElement;


    this.chartRange =
      select.value as
      | '1day'
      | '30days'
      | '7months'
      | 'thisYear';


    this.calculateChartData();

    this.cdr.detectChanges();

  }


  // =========================================================
  // CALCULATE CHART DATA
  // =========================================================

  calculateChartData(): void {

    this.hoveredDay =
      null;


    if (
      this.chartRange ===
      '1day'
    ) {

      this.calculateToday();


      this.chartTitle =
        'Today';


      this.chartLabel1 =
        '';

      this.chartLabel2 =
        '';

      this.chartLabel3 =
        '';

      this.chartLabel4 =
        'Today';

    }


    else if (
      this.chartRange ===
      '30days'
    ) {

      this.calculateLast30Days();


      this.chartTitle =
        'Last 30 Days';


      this.chartLabel1 =
        '30 Days Ago';

      this.chartLabel2 =
        '20 Days Ago';

      this.chartLabel3 =
        '10 Days Ago';

      this.chartLabel4 =
        'Today';

    }


    else if (
      this.chartRange ===
      '7months'
    ) {

      this.calculateLast7Months();


      this.chartTitle =
        'Last 7 Months';


      this.chartLabel1 =
        this.dailySales[0]?.shortDate ?? '';


      this.chartLabel2 =
        this.dailySales[
          Math.floor(
            this.dailySales.length / 3
          )
        ]?.shortDate ?? '';


      this.chartLabel3 =
        this.dailySales[
          Math.floor(
            (this.dailySales.length * 2) / 3
          )
        ]?.shortDate ?? '';


      this.chartLabel4 =
        this.dailySales[
          this.dailySales.length - 1
        ]?.shortDate ?? '';

    }


    else {

      this.calculateThisYear();


      this.chartTitle =
        'This Year';


      this.chartLabel1 =
        this.dailySales[0]?.shortDate ?? '';


      this.chartLabel2 =
        this.dailySales[
          Math.floor(
            this.dailySales.length / 3
          )
        ]?.shortDate ?? '';


      this.chartLabel3 =
        this.dailySales[
          Math.floor(
            (this.dailySales.length * 2) / 3
          )
        ]?.shortDate ?? '';


      this.chartLabel4 =
        this.dailySales[
          this.dailySales.length - 1
        ]?.shortDate ?? '';

    }


    this.updateChartPositions();

  }


  // =========================================================
  // TODAY
  // =========================================================

  calculateToday(): void {

    const today =
      new Date();


    const todayKey =
      this.getDateKey(
        today
      );


    let total =
      0;


    this.orders

      .filter(
        order =>
          order.status.toLowerCase() ===
          'completed'
      )

      .forEach(
        order => {

          const orderDate =
            this.parseOrderDate(
              order.date
            );


          if (
            this.getDateKey(
              orderDate
            ) === todayKey
          ) {

            total +=
              Number(
                order.total ??
                order.amount ??
                0
              );

          }

        }
      );


    this.dailySales = [

      {

        date:
          today.toLocaleDateString(
            'en-US',
            {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            }
          ),

        shortDate:
          today.toLocaleDateString(
            'en-US',
            {
              month: 'short',
              day: 'numeric'
            }
          ),

        amount:
          total,

        x:
          450,

        y:
          260,

        hasSale:
          total > 0

      }

    ];


    this.dailyChartTotal =
      total;

  }


  // =========================================================
  // LAST 30 DAYS
  // =========================================================

  calculateLast30Days(): void {

    const today =
      new Date();


    const salesMap =
      new Map<string, number>();


    this.orders

      .filter(
        order =>
          order.status.toLowerCase() ===
          'completed'
      )

      .forEach(
        order => {

          const date =
            this.parseOrderDate(
              order.date
            );


          const key =
            this.getDateKey(
              date
            );


          salesMap.set(

            key,

            (
              salesMap.get(key) ?? 0
            ) +

            Number(
              order.total ??
              order.amount ??
              0
            )

          );

        }
      );


    const data:
      DailySale[] = [];


    for (
      let i = 29;
      i >= 0;
      i--
    ) {

      const date =
        new Date(

          today.getFullYear(),

          today.getMonth(),

          today.getDate() - i

        );


      const key =
        this.getDateKey(
          date
        );


      const amount =
        salesMap.get(key) ?? 0;


      data.push({

        date:
          date.toLocaleDateString(
            'en-US',
            {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            }
          ),

        shortDate:
          date.toLocaleDateString(
            'en-US',
            {
              month: 'short',
              day: 'numeric'
            }
          ),

        amount,

        x:
          0,

        y:
          260,

        hasSale:
          amount > 0

      });

    }


    this.dailySales =
      data;


    this.dailyChartTotal =
      data.reduce(

        (
          total,
          day
        ) =>

          total +
          day.amount,

        0

      );

  }


  // =========================================================
  // LAST 7 MONTHS
  // =========================================================

  calculateLast7Months(): void {

    const today =
      new Date();


    const salesMap =
      new Map<string, number>();


    this.orders

      .filter(
        order =>
          order.status.toLowerCase() ===
          'completed'
      )

      .forEach(
        order => {

          const date =
            this.parseOrderDate(
              order.date
            );


          const key =
            this.getMonthKey(
              date
            );


          salesMap.set(

            key,

            (
              salesMap.get(key) ?? 0
            ) +

            Number(
              order.total ??
              order.amount ??
              0
            )

          );

        }
      );


    const data:
      DailySale[] = [];


    for (
      let i = 6;
      i >= 0;
      i--
    ) {

      const date =
        new Date(

          today.getFullYear(),

          today.getMonth() - i,

          1

        );


      const key =
        this.getMonthKey(
          date
        );


      const amount =
        salesMap.get(key) ?? 0;


      data.push({

        date:
          date.toLocaleDateString(
            'en-US',
            {
              month: 'long',
              year: 'numeric'
            }
          ),

        shortDate:
          date.toLocaleDateString(
            'en-US',
            {
              month: 'short',
              year: 'numeric'
            }
          ),

        amount,

        x:
          0,

        y:
          260,

        hasSale:
          amount > 0

      });

    }


    this.dailySales =
      data;


    this.dailyChartTotal =
      data.reduce(

        (
          total,
          day
        ) =>

          total +
          day.amount,

        0

      );

  }


  // =========================================================
  // THIS YEAR
  // =========================================================

  calculateThisYear(): void {

    const today =
      new Date();


    const currentMonth =
      today.getMonth();


    const salesMap =
      new Map<string, number>();


    this.orders

      .filter(
        order =>
          order.status.toLowerCase() ===
          'completed'
      )

      .forEach(
        order => {

          const date =
            this.parseOrderDate(
              order.date
            );


          if (
            date.getFullYear() !==
            today.getFullYear()
          ) {

            return;

          }


          const key =
            this.getMonthKey(
              date
            );


          salesMap.set(

            key,

            (
              salesMap.get(key) ?? 0
            ) +

            Number(
              order.total ??
              order.amount ??
              0
            )

          );

        }
      );


    const data:
      DailySale[] = [];


    for (
      let month = 0;
      month <= currentMonth;
      month++
    ) {

      const date =
        new Date(

          today.getFullYear(),

          month,

          1

        );


      const key =
        this.getMonthKey(
          date
        );


      const amount =
        salesMap.get(key) ?? 0;


      data.push({

        date:
          date.toLocaleDateString(
            'en-US',
            {
              month: 'long',
              year: 'numeric'
            }
          ),

        shortDate:
          date.toLocaleDateString(
            'en-US',
            {
              month: 'short'
            }
          ),

        amount,

        x:
          0,

        y:
          260,

        hasSale:
          amount > 0

      });

    }


    this.dailySales =
      data;


    this.dailyChartTotal =
      data.reduce(

        (
          total,
          day
        ) =>

          total +
          day.amount,

        0

      );

  }


  // =========================================================
  // UPDATE GRAPH POSITIONS
  // =========================================================

  updateChartPositions(): void {

    if (
      this.dailySales.length ===
      0
    ) {

      return;

    }


    const maxAmount =
      Math.max(

        ...this.dailySales.map(
          day =>
            day.amount
        ),

        1

      );


    const width =
      900;


    const bottom =
      260;


    const height =
      190;


    if (
      this.dailySales.length ===
      1
    ) {

      const day =
        this.dailySales[0];


      day.x =
        450;


      day.y =
        bottom -

        (
          day.amount /
          maxAmount
        ) *

        height;


      return;

    }


    const step =
      width /
      (
        this.dailySales.length - 1
      );


    this.dailySales.forEach(

      (
        day,
        index
      ) => {

        day.x =
          index * step;


        day.y =
          bottom -

          (
            day.amount /
            maxAmount
          ) *

          height;

      }

    );

  }


  // =========================================================
  // TOTAL PRODUCTS
  // =========================================================

  get totalProducts(): number {

    return this.products.length;

  }


  // =========================================================
  // TOTAL CUSTOMERS
  // =========================================================

  get totalCustomers(): number {

    return this.customers.length;

  }


  // =========================================================
  // TOTAL ORDERS
  // =========================================================

  get totalOrders(): number {

    return this.orders.length;

  }


  // =========================================================
  // TOTAL SALES
  // =========================================================

  get totalSales(): number {

    return this.orders

      .filter(
        order =>
          order.status.toLowerCase() ===
          'completed'
      )

      .reduce(

        (
          total,
          order
        ) =>

          total +

          Number(
            order.total ??
            order.amount ??
            0
          ),

        0

      );

  }


  // =========================================================
  // TODAY SALES
  // =========================================================

  get todaySales(): number {

    const today =
      this.getDateKey(
        new Date()
      );


    return this.orders

      .filter(
        order =>
          order.status.toLowerCase() ===
          'completed'
      )

      .reduce(

        (
          total,
          order
        ) => {

          const orderDate =
            this.getDateKey(
              this.parseOrderDate(
                order.date
              )
            );


          if (
            orderDate === today
          ) {

            return (

              total +

              Number(
                order.total ??
                order.amount ??
                0
              )

            );

          }


          return total;

        },

        0

      );

  }


  // =========================================================
  // PENDING ORDERS
  // =========================================================

  get pendingOrders(): number {

    return this.orders.filter(

      order =>
        order.status.toLowerCase() ===
        'pending'

    ).length;

  }


  // =========================================================
  // INVENTORY
  // =========================================================

  get inStockProducts(): number {

    return this.products.filter(

      product =>
        product.stock >
        this.settings.lowStockLimit

    ).length;

  }


  get lowStockProducts(): number {

    return this.products.filter(

      product =>

        product.stock > 0 &&

        product.stock <=
        this.settings.lowStockLimit

    ).length;

  }


  get outOfStockProducts(): number {

    return this.products.filter(

      product =>
        product.stock <= 0

    ).length;

  }


  // =========================================================
  // INVENTORY HEALTH
  // =========================================================

  get inventoryHealth(): number {

    if (
      this.products.length ===
      0
    ) {

      return 100;

    }


    return Math.round(

      (
        this.inStockProducts /
        this.products.length
      ) *

      100

    );

  }


  // =========================================================
  // RECENT ORDERS
  // =========================================================

  get recentOrders(): Order[] {

    return [

      ...this.orders

    ]

      .reverse()

      .slice(
        0,
        5
      );

  }


  // =========================================================
  // GRAPH POINTS
  // =========================================================

  get dailyChartPoints(): string {

    if (
      this.dailySales.length ===
      0
    ) {

      return '0,260 900,260';

    }


    if (
      this.dailySales.length ===
      1
    ) {

      const day =
        this.dailySales[0];


      return `${day.x},${day.y}`;

    }


    return this.dailySales

      .map(

        day =>
          `${day.x},${day.y}`

      )

      .join(' ');

  }


  // =========================================================
  // GRAPH FILL
  // =========================================================

  get dailyChartFillPoints(): string {

    if (
      this.dailySales.length ===
      0
    ) {

      return '0,260 900,260';

    }


    if (
      this.dailySales.length ===
      1
    ) {

      const day =
        this.dailySales[0];


      return `
        0,260
        ${day.x},${day.y}
        900,260
      `;

    }


    return `

      0,260

      ${this.dailyChartPoints}

      900,260

    `;

  }


  // =========================================================
  // SHOW TOOLTIP
  // =========================================================

  showDayTooltip(
    day: DailySale
  ): void {

    this.hoveredDay =
      day;


    const tooltipHalfWidth =
      92;


    const minimumX =
      tooltipHalfWidth;


    const maximumX =
      900 -
      tooltipHalfWidth;


    this.tooltipX =
      Math.max(

        minimumX,

        Math.min(
          maximumX,
          day.x
        )

      );


    this.tooltipY =
      day.y;

  }


  // =========================================================
  // HIDE TOOLTIP
  // =========================================================

  hideDayTooltip(): void {

    this.hoveredDay =
      null;

  }


  // =========================================================
  // FORMAT ORDER DATE
  // =========================================================

  formatOrderDate(
    date: string
  ): string {

    if (!date) {

      return '';

    }


    const parsed =
      new Date(date);


    if (
      isNaN(
        parsed.getTime()
      )
    ) {

      return date;

    }


    return parsed.toLocaleDateString(

      'en-US',

      {

        month:
          'short',

        day:
          '2-digit',

        year:
          'numeric'

      }

    );

  }


  // =========================================================
  // NORMALIZE ORDER STATUS
  // =========================================================

  normalizeStatus(
    status: string
  ):
    | 'Completed'
    | 'Pending'
    | 'Cancelled' {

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


  // =========================================================
  // DATE KEY
  // =========================================================

  private getDateKey(
    date: Date
  ): string {

    return [

      date.getFullYear(),

      String(
        date.getMonth() + 1
      ).padStart(
        2,
        '0'
      ),

      String(
        date.getDate()
      ).padStart(
        2,
        '0'
      )

    ].join('-');

  }


  // =========================================================
  // MONTH KEY
  // =========================================================

  private getMonthKey(
    date: Date
  ): string {

    return [

      date.getFullYear(),

      String(
        date.getMonth() + 1
      ).padStart(
        2,
        '0'
      )

    ].join('-');

  }


  // =========================================================
  // DATE PARSER
  // =========================================================

  private parseOrderDate(
    value: string
  ): Date {

    const parsed =
      new Date(value);


    if (
      !isNaN(
        parsed.getTime()
      )
    ) {

      return parsed;

    }


    return new Date();

  }

}