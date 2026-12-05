import { ProductService } from '../product.service';
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Product {
  id?: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit, OnDestroy {

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  showAddProduct = false;
  showEditProduct = false;
  editingProductId: number | null = null;

  searchTerm = '';
  filterStatus = 'all';
  showFilterMenu = false;

  lowStockLimit = 5;

  currencySymbol = 'Rs.';

  newProduct: Product = {
    name: '',
    sku: '',
    category: 'Clothing',
    price: 0,
    stock: 0
  };

  products: Product[] = [
    {
      name: 'Casual Shirt',
      sku: 'SKU-1001',
      category: 'Clothing',
      price: 1999,
      stock: 42
    },
    {
      name: 'Leather Bag',
      sku: 'SKU-1002',
      category: 'Accessories',
      price: 2850,
      stock: 18
    },
    {
      name: 'Running Shoes',
      sku: 'SKU-1003',
      category: 'Footwear',
      price: 4500,
      stock: 27
    },
    {
      name: 'Smart Watch',
      sku: 'SKU-1004',
      category: 'Electronics',
      price: 6999,
      stock: 7
    },
    {
      name: 'Wireless Headphones',
      sku: 'SKU-1005',
      category: 'Electronics',
      price: 3499,
      stock: 0
    }
  ];

  private settingsHandler = (): void => {
    this.loadLowStockLimit();
    this.loadCurrency();
  };

  ngOnInit(): void {
    this.loadProducts();
    this.loadLowStockLimit();
    this.loadCurrency();

    window.addEventListener(
      'settingsUpdated',
      this.settingsHandler
    );
  }

  ngOnDestroy(): void {
    window.removeEventListener(
      'settingsUpdated',
      this.settingsHandler
    );
  }

  loadProducts(): void {
    console.log('Loading products from API...');

    this.productService.getProducts().subscribe({
      next: (data) => {

        console.log('PRODUCT API DATA:', data);
        console.log('PRODUCT API COUNT:', data.length);

        this.products = data.map(product => ({
          id: Number(product.id),
          name: product.name,
          sku: product.sku || '',

          // FIXED: read category from backend
          category: product.category || 'General',

          price: Number(product.price),
          stock: Number(product.stock)
        }));

        this.cdr.detectChanges();

        console.log(
          'PRODUCTS AFTER MAPPING:',
          this.products
        );

        console.log(
          'PRODUCTS COUNT AFTER MAPPING:',
          this.products.length
        );
      },

      error: (error) => {
        console.error(
          'Could not load products from API:',
          error
        );
      }
    });
  }

  loadLowStockLimit(): void {
    const savedSettings =
      localStorage.getItem('business_settings');

    if (!savedSettings) {
      this.lowStockLimit = 5;
      return;
    }

    try {
      const settings =
        JSON.parse(savedSettings);

      this.lowStockLimit =
        Number(settings.lowStockLimit) || 5;

    } catch {
      this.lowStockLimit = 5;
    }
  }

  loadCurrency(): void {
    const savedSettings =
      localStorage.getItem('business_settings');

    if (!savedSettings) {
      this.currencySymbol = 'Rs.';
      return;
    }

    try {
      const settings =
        JSON.parse(savedSettings);

      this.currencySymbol =
        this.getCurrencySymbol(settings.currency);

    } catch {
      this.currencySymbol = 'Rs.';
    }
  }

  getCurrencySymbol(currency: string): string {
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

  openAddProduct(): void {
    this.showAddProduct = true;
  }

  closeAddProduct(): void {
    this.showAddProduct = false;
  }

  addProduct(): void {

    if (
      !this.newProduct.name.trim() ||
      !this.newProduct.sku.trim() ||
      this.newProduct.price <= 0
    ) {
      alert(
        'Please enter product name, SKU and a valid price.'
      );
      return;
    }

    const productToSave = {

      name: this.newProduct.name,

      sku: this.newProduct.sku,

      // FIXED: send category to backend
      category: this.newProduct.category,

      price: this.newProduct.price,

      stock: this.newProduct.stock
    };

    console.log(
      'PRODUCT BEING SENT:',
      productToSave
    );

    this.productService
      .addProduct(productToSave)
      .subscribe({

        next: (savedProduct) => {

          console.log(
            'Product saved to database:',
            savedProduct
          );

          this.products.push({

            id: Number(savedProduct.id),

            name: savedProduct.name,

            sku: savedProduct.sku || '',

            // FIXED: keep selected category
            category:
              savedProduct.category ||
              this.newProduct.category,

            price: Number(savedProduct.price),

            stock: Number(savedProduct.stock)
          });

          this.saveProducts();

          this.newProduct = {
            name: '',
            sku: '',
            category: 'Clothing',
            price: 0,
            stock: 0
          };

          this.showAddProduct = false;

          this.cdr.detectChanges();

          alert(
            'Product added successfully!'
          );
        },

        error: (error) => {

          console.error(
            'Could not save product:',
            error
          );

          alert(
            'Could not save product to database.'
          );
        }
      });
  }

  deleteProduct(product: Product): void {

    if (!product.id) {
      alert('Product ID not found.');
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.productService
      .deleteProduct(product.id)
      .subscribe({

        next: () => {

          this.products =
            this.products.filter(
              p => p.id !== product.id
            );

          this.saveProducts();

          alert(
            'Product deleted successfully!'
          );
        },

        error: (error) => {

          console.error(
            'Could not delete product:',
            error
          );

          alert(
            'Could not delete product from database.'
          );
        }
      });
  }

  editProduct(product: Product): void {

    if (!product.id) {
      alert('Product ID not found.');
      return;
    }

    this.editingProductId =
      product.id;

    this.newProduct = {

      name: product.name,

      sku: product.sku,

      // FIXED: load current category into edit form
      category: product.category,

      price: product.price,

      stock: product.stock
    };

    this.showEditProduct = true;
    this.showAddProduct = true;
  }

  updateProduct(): void {

    if (!this.editingProductId) {
      return;
    }

    if (
      !this.newProduct.name.trim() ||
      !this.newProduct.sku.trim() ||
      this.newProduct.price <= 0
    ) {
      alert(
        'Please enter product name, SKU and a valid price.'
      );
      return;
    }

    const updatedProduct = {

      name: this.newProduct.name,

      sku: this.newProduct.sku,

      // FIXED: send updated category to backend
      category: this.newProduct.category,

      price: this.newProduct.price,

      stock: this.newProduct.stock
    };

    console.log(
      'PRODUCT UPDATE BEING SENT:',
      updatedProduct
    );

    this.productService
      .updateProduct(
        this.editingProductId,
        updatedProduct
      )
      .subscribe({

        next: (savedProduct) => {

          console.log(
            'Product updated in database:',
            savedProduct
          );

          const index =
            this.products.findIndex(
              p =>
                p.id ===
                this.editingProductId
            );

          if (index !== -1) {

            this.products[index] = {

              id: Number(savedProduct.id),

              name: savedProduct.name,

              sku: savedProduct.sku || '',

              // FIXED: keep updated category
              category:
                savedProduct.category ||
                this.newProduct.category,

              price: Number(savedProduct.price),

              stock: Number(savedProduct.stock)
            };
          }

          this.saveProducts();

          this.showEditProduct = false;

          this.editingProductId = null;

          this.newProduct = {
            name: '',
            sku: '',
            category: 'Clothing',
            price: 0,
            stock: 0
          };

          this.cdr.detectChanges();

          alert(
            'Product updated successfully!'
          );
        },

        error: (error) => {

          console.error(
            'Could not update product:',
            error
          );

          alert(
            'Could not update product in database.'
          );
        }
      });
  }

  saveProducts(): void {

    localStorage.setItem(
      'business_products',
      JSON.stringify(this.products)
    );

    window.dispatchEvent(
      new Event('productsUpdated')
    );
  }

  getStatus(stock: number): string {

    if (stock <= 0) {
      return 'Out of Stock';
    }

    if (stock <= this.lowStockLimit) {
      return 'Low Stock';
    }

    return 'In Stock';
  }

  get filteredProducts(): Product[] {

    const search =
      this.searchTerm
        .toLowerCase()
        .trim();

    return this.products.filter(
      product => {

        const matchesSearch =
          product.name
            .toLowerCase()
            .includes(search) ||

          product.sku
            .toLowerCase()
            .includes(search) ||

          product.category
            .toLowerCase()
            .includes(search);

        let matchesFilter = true;

        if (
          this.filterStatus ===
          'in-stock'
        ) {
          matchesFilter =
            product.stock >
            this.lowStockLimit;
        }

        if (
          this.filterStatus ===
          'low-stock'
        ) {
          matchesFilter =
            product.stock > 0 &&
            product.stock <=
            this.lowStockLimit;
        }

        if (
          this.filterStatus ===
          'out-stock'
        ) {
          matchesFilter =
            product.stock <= 0;
        }

        return (
          matchesSearch &&
          matchesFilter
        );
      }
    );
  }

  toggleFilterMenu(): void {
    this.showFilterMenu =
      !this.showFilterMenu;
  }

  setFilter(status: string): void {

    this.filterStatus =
      status;

    this.showFilterMenu =
      false;
  }
}