import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { OrderService } from '../order.service';

interface Order {
  id: string;
  customer: string;
  customerId: number;
  product: string;
  productId: number;
  date: string;
  amount: number;
  quantity: number;
  total: number;
  status:
    | 'Completed'
    | 'Pending'
    | 'Cancelled';
}

interface Customer {
  id: number;
  name: string;
}

interface ProductSale {
  product: string;
  quantity: number;
  revenue: number;
}

interface DailySale {
  date: string;
  shortDate: string;
  amount: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-sales-reports',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './sales-reports.html',
  styleUrl: './sales-reports.css'
})
export class SalesReports
  implements OnInit, OnDestroy {

  orders: Order[] = [];
  completedOrders: Order[] = [];
  periodOrdersList: Order[] = [];
  productSales: ProductSale[] = [];
  dailySales: DailySale[] = [];
  customers: Customer[] = [];

  selectedPeriod:
    | '1'
    | '7'
    | '30'
    | 'all' = '30';

  hoveredDay:
    DailySale | null = null;

  Math = Math;

  constructor(
    private orderService: OrderService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadSavedPeriod();
  }

  ngOnInit(): void {

    this.loadSavedPeriod();

    console.log(
      'SALES REPORT PERIOD AFTER LOAD:',
      this.selectedPeriod
    );

    this.loadCustomers();
    this.loadOrders();

    window.addEventListener(
      'ordersUpdated',
      this.handleOrdersUpdated
    );
  }

  private loadSavedPeriod(): void {

    const savedPeriod =
      localStorage.getItem(
        'salesReportPeriod'
      );

    if (
      savedPeriod === '1' ||
      savedPeriod === '7' ||
      savedPeriod === '30' ||
      savedPeriod === 'all'
    ) {

      this.selectedPeriod =
        savedPeriod;

    } else {

      this.selectedPeriod =
        '30';

      localStorage.setItem(
        'salesReportPeriod',
        '30'
      );
    }
  }

  handleOrdersUpdated = (): void => {
    this.loadOrders();
  };

  ngOnDestroy(): void {

    window.removeEventListener(
      'ordersUpdated',
      this.handleOrdersUpdated
    );
  }

  private loadCustomers(): void {

    const savedCustomers =
      localStorage.getItem(
        'customers'
      );

    if (!savedCustomers) {

      this.customers = [];

      return;
    }

    try {

      const data =
        JSON.parse(
          savedCustomers
        );

      this.customers =
        data.map(
          (customer: any) => ({

            id:
              Number(
                customer.id ??
                customer.Id
              ),

            name:
              customer.name ??
              customer.Name ??
              'Unknown Customer'

          })
        );

    } catch {

      this.customers = [];

    }
  }

  loadOrders(): void {

    console.log(
      'Loading sales reports from database...'
    );

    this.orderService
      .getOrders()
      .subscribe({

        next: (
          apiOrders: any[]
        ) => {

          console.log(
            'SALES ORDERS FROM DATABASE:',
            apiOrders
          );

          this.orders =
            apiOrders.map(
              (
                order: any
              ) => {

                const customer =
                  this.customers.find(
                    customer =>
                      customer.id ===
                      Number(
                        order.customerId ??
                        order.CustomerId
                      )
                  );

                return {

                  id:
                    String(
                      order.id ??
                      order.Id
                    ),

                  customer:
                    customer?.name ??
                    'Customer',

                  customerId:
                    Number(
                      order.customerId ??
                      order.CustomerId ??
                      0
                    ),

                  product:
                    order.productName ??
                    order.ProductName ??
                    'Unknown Product',

                  productId:
                    Number(
                      order.productId ??
                      order.ProductId ??
                      0
                    ),

                  date:
                    order.orderDate ??
                    order.OrderDate ??
                    new Date().toISOString(),

                  amount:
                    Number(
                      order.total ??
                      order.Total ??
                      0
                    ),

                  quantity:
                    Number(
                      order.quantity ??
                      order.Quantity ??
                      1
                    ),

                  total:
                    Number(
                      order.total ??
                      order.Total ??
                      0
                    ),

                  status:
                    order.status ??
                    order.Status ??
                    'Pending'

                };

              }
            );

          this.completedOrders =
            this.orders.filter(
              order =>
                order.status
                  .toLowerCase() ===
                'completed'
            );

          this.periodOrdersList =
            this.getOrdersForSelectedPeriod();

          console.log(
            'COMPLETED ORDERS:',
            this.completedOrders
          );

          console.log(
            'SELECTED PERIOD:',
            this.selectedPeriod
          );

          console.log(
            'PERIOD ORDERS:',
            this.periodOrdersList
          );

          this.calculateProductSales();

          this.calculateDailySales();

          this.cdr.detectChanges();

        },

        error: (
          error
        ) => {

          console.error(
            'Could not load sales reports from database:',
            error
          );

          this.orders = [];
          this.completedOrders = [];
          this.periodOrdersList = [];
          this.productSales = [];
          this.dailySales = [];

          this.cdr.detectChanges();

          alert(
            'Could not load sales reports from database.'
          );

        }

      });
  }

  private getOrderValue(
    order: Order
  ): number {

    return Number(
      order.total ??
      order.amount ??
      0
    );
  }

  get totalSales(): number {

    return this.completedOrders.reduce(
      (
        total,
        order
      ) =>
        total +
        this.getOrderValue(
          order
        ),
      0
    );
  }

  get totalOrders(): number {

    return this.completedOrders.length;

  }

  get totalUnitsSold(): number {

    return this.completedOrders.reduce(
      (
        total,
        order
      ) =>
        total +
        Number(
          order.quantity ?? 1
        ),
      0
    );
  }

  get averageOrderValue(): number {

    if (
      this.totalOrders === 0
    ) {

      return 0;

    }

    return (
      this.totalSales /
      this.totalOrders
    );
  }

  get todaySales(): number {

    const today =
      this.getDateKey(
        new Date()
      );

    return this.completedOrders.reduce(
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
          orderDate ===
          today
        ) {

          return (
            total +
            this.getOrderValue(
              order
            )
          );

        }

        return total;

      },
      0
    );
  }

  get periodSales(): number {

    return this.periodOrdersList.reduce(
      (
        total,
        order
      ) =>
        total +
        this.getOrderValue(
          order
        ),
      0
    );
  }

  get periodOrders(): number {

    return this.periodOrdersList.length;

  }

  private getOrdersForSelectedPeriod(): Order[] {

    if (
      this.selectedPeriod ===
      'all'
    ) {

      return [
        ...this.completedOrders
      ];

    }

    const today =
      new Date();

    const todayStart =
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );

    /*
     * 1 DAY = TODAY ONLY
     */
    if (
      this.selectedPeriod ===
      '1'
    ) {

      return this.completedOrders.filter(
        order => {

          const orderDate =
            this.parseOrderDate(
              order.date
            );

          const orderDay =
            new Date(
              orderDate.getFullYear(),
              orderDate.getMonth(),
              orderDate.getDate()
            );

          return (
            orderDay.getTime() ===
            todayStart.getTime()
          );

        }
      );
    }

    const days =
      this.selectedPeriod === '7'
        ? 7
        : 30;

    const startDate =
      new Date(
        todayStart
      );

    startDate.setDate(
      startDate.getDate() -
      (
        days - 1
      )
    );

    return this.completedOrders.filter(
      order => {

        const orderDate =
          this.parseOrderDate(
            order.date
          );

        const orderDay =
          new Date(
            orderDate.getFullYear(),
            orderDate.getMonth(),
            orderDate.getDate()
          );

        return (
          orderDay >=
          startDate &&
          orderDay <=
          todayStart
        );

      }
    );
  }

  calculateProductSales(): void {

    const selectedOrders =
      this.getOrdersForSelectedPeriod();

    const salesMap =
      new Map<
        string,
        ProductSale
      >();

    selectedOrders.forEach(
      order => {

        const product =
          order.product ||
          'Unknown Product';

        const quantity =
          Number(
            order.quantity ??
            1
          );

        const revenue =
          this.getOrderValue(
            order
          );

        const existing =
          salesMap.get(
            product
          );

        if (existing) {

          existing.quantity +=
            quantity;

          existing.revenue +=
            revenue;

        } else {

          salesMap.set(
            product,
            {
              product:
                product,
              quantity:
                quantity,
              revenue:
                revenue
            }
          );

        }

      }
    );

    this.productSales =
      Array.from(
        salesMap.values()
      ).sort(
        (
          a,
          b
        ) =>
          b.revenue -
          a.revenue
      );
  }

  calculateDailySales(): void {

    const today =
      new Date();

    let days = 30;

    if (
      this.selectedPeriod ===
      '1'
    ) {

      days = 1;

    } else if (
      this.selectedPeriod ===
      '7'
    ) {

      days = 7;

    } else if (
      this.selectedPeriod ===
      '30'
    ) {

      days = 30;

    } else {

      if (
        this.completedOrders.length ===
        0
      ) {

        days = 30;

      } else {

        const dates =
          this.completedOrders.map(
            order =>
              this.parseOrderDate(
                order.date
              )
          );

        const oldestDate =
          new Date(
            Math.min(
              ...dates.map(
                date =>
                  date.getTime()
              )
            )
          );

        const todayStart =
          new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
          );

        const oldestStart =
          new Date(
            oldestDate.getFullYear(),
            oldestDate.getMonth(),
            oldestDate.getDate()
          );

        const difference =
          Math.floor(
            (
              todayStart.getTime() -
              oldestStart.getTime()
            ) /
            (
              1000 *
              60 *
              60 *
              24
            )
          );

        days =
          Math.max(
            difference + 1,
            1
          );

      }
    }

    const salesMap =
      new Map<
        string,
        number
      >();

    const selectedOrders =
      this.getOrdersForSelectedPeriod();

    selectedOrders.forEach(
      order => {

        const orderDate =
          this.parseOrderDate(
            order.date
          );

        const key =
          this.getDateKey(
            orderDate
          );

        const current =
          salesMap.get(
            key
          ) ?? 0;

        salesMap.set(
          key,
          current +
          this.getOrderValue(
            order
          )
        );

      }
    );

    const data:
      DailySale[] = [];

    for (
      let i =
        days - 1;

      i >= 0;

      i--
    ) {

      const date =
        new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() -
          i
        );

      const key =
        this.getDateKey(
          date
        );

      const amount =
        salesMap.get(
          key
        ) ?? 0;

      data.push({

        date:
          date.toLocaleDateString(
            'en-US',
            {
              month:
                'long',
              day:
                'numeric',
              year:
                'numeric'
            }
          ),

        shortDate:
          date.toLocaleDateString(
            'en-US',
            {
              month:
                'short',
              day:
                'numeric'
            }
          ),

        amount:
          amount,

        x:
          0,

        y:
          200

      });

    }

    const maxAmount =
      Math.max(
        ...data.map(
          day =>
            day.amount
        ),
        1
      );

    const width =
      900;

    const height =
      160;

    const bottom =
      200;

    const step =
      data.length > 1
        ? width /
          (
            data.length - 1
          )
        : width;

    data.forEach(
      (
        day,
        index
      ) => {

        day.x =
          index *
          step;

        day.y =
          bottom -
          (
            day.amount /
            maxAmount
          ) *
          height;

      }
    );

    this.dailySales =
      data;
  }

  get chartPoints(): string {

    if (
      this.dailySales.length ===
      0
    ) {

      return '0,200 900,200';

    }

    return this.dailySales
      .map(
        day =>
          `${day.x},${day.y}`
      )
      .join(' ');
  }

  get chartFillPoints(): string {

    if (
      this.dailySales.length ===
      0
    ) {

      return '0,200 900,200';

    }

    return `
      0,200
      ${this.chartPoints}
      900,200
    `;
  }

  get bestProduct():
    ProductSale | null {

    if (
      this.productSales.length ===
      0
    ) {

      return null;

    }

    return this.productSales[0];

  }

  get maxProductRevenue(): number {

    if (
      this.productSales.length ===
      0
    ) {

      return 1;

    }

    return Math.max(
      ...this.productSales.map(
        product =>
          product.revenue
      )
    );
  }

  changePeriod(
    period:
      | '1'
      | '7'
      | '30'
      | 'all'
  ): void {

    this.selectedPeriod =
      period;

    localStorage.setItem(
      'salesReportPeriod',
      period
    );

    console.log(
      'CHANGED SALES PERIOD:',
      this.selectedPeriod
    );

    this.periodOrdersList =
      this.getOrdersForSelectedPeriod();

    this.calculateProductSales();

    this.calculateDailySales();

    this.cdr.detectChanges();
  }

  formatCurrency(
    amount: number
  ): string {

    return Number(
      amount
    ).toLocaleString(
      'en-IN',
      {
        maximumFractionDigits:
          0
      }
    );
  }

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