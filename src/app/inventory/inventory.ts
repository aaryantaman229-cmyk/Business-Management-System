import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../product.service';

interface InventoryProduct {
  id: number;
  name: string;
  category: string;
  sku: string;
  stock: number;
  price: number;
}

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class Inventory implements OnInit {

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  products: InventoryProduct[] = [];

  searchText = '';
  stockFilter = 'All';

  showModal = false;
  editingProduct: InventoryProduct | null = null;

  currency = 'NPR';
  currencySymbol = 'Rs.';

  productForm = {
    name: '',
    category: '',
    sku: '',
    stock: 0,
    price: 0
  };

  ngOnInit(): void {

    this.loadCurrency();

    this.loadProducts();

    window.addEventListener(
      'productsUpdated',
      this.handleProductsUpdate
    );

    window.addEventListener(
      'currencyUpdated',
      this.handleCurrencyUpdate
    );
  }

  private handleProductsUpdate = (): void => {
    this.loadProducts();
  };

  private handleCurrencyUpdate = (): void => {

    this.loadCurrency();

    this.cdr.detectChanges();
  };

  private loadCurrency(): void {

    const savedCurrency =
      localStorage.getItem('business_currency');

    if (
      savedCurrency === 'NPR' ||
      savedCurrency === 'USD' ||
      savedCurrency === 'INR'
    ) {
      this.currency = savedCurrency;
    } else {
      this.currency = 'NPR';
    }

    this.currencySymbol =
      this.getCurrencySymbol(this.currency);
  }

  private getCurrencySymbol(
    currency: string
  ): string {

    switch (currency) {

      case 'USD':
        return '$';

      case 'INR':
        return '₹';

      case 'NPR':
      default:
        return 'Rs.';
    }
  }

  // ==========================================
  // LOAD PRODUCTS FROM DATABASE
  // ==========================================

  private loadProducts(): void {

    console.log(
      'Loading inventory products from database...'
    );

    this.productService
      .getProducts()
      .subscribe({

        next: (apiProducts: any[]) => {

          console.log(
            'INVENTORY PRODUCTS FROM DATABASE:',
            apiProducts
          );

          this.products =
            apiProducts.map(
              (product: any) => {

                return {

                  id:
                    Number(
                      product.id ??
                      product.Id
                    ),

                  name:
                    product.name ??
                    product.Name ??
                    '',

                  category:
                    product.category ??
                    product.Category ??
                    'General',

                  sku:
                    product.sku ??
                    product.SKU ??
                    '',

                  stock:
                    Number(
                      product.stock ??
                      product.Stock ??
                      0
                    ),

                  price:
                    Number(
                      product.price ??
                      product.Price ??
                      0
                    )
                };
              }
            );

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Could not load inventory from database:',
            error
          );

          alert(
            'Could not load inventory from database.'
          );

          this.cdr.detectChanges();
        }
      });
  }

  refreshProducts(): void {
    this.loadProducts();
  }

  // ==========================================
  // SEARCH + FILTER
  // ==========================================

  get filteredProducts(): InventoryProduct[] {

    return this.products.filter(
      product => {

        const search =
          this.searchText
            .toLowerCase()
            .trim();

        const matchesSearch =
          product.name
            .toLowerCase()
            .includes(search)
          ||
          product.category
            .toLowerCase()
            .includes(search)
          ||
          product.sku
            .toLowerCase()
            .includes(search);

        const status =
          this.getStatus(product.stock);

        const matchesStatus =
          this.stockFilter === 'All'
          ||
          status === this.stockFilter;

        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );
  }

  // ==========================================
  // SUMMARY
  // ==========================================

  get inStock(): number {

    return this.products.filter(
      product =>
        product.stock > 5
    ).length;
  }

  get lowStock(): number {

    return this.products.filter(
      product =>
        product.stock > 0 &&
        product.stock <= 5
    ).length;
  }

  get outOfStock(): number {

    return this.products.filter(
      product =>
        product.stock === 0
    ).length;
  }

  getStatus(
    stock: number
  ): string {

    if (stock === 0) {
      return 'Out of Stock';
    }

    if (stock <= 5) {
      return 'Low Stock';
    }

    return 'In Stock';
  }

  // ==========================================
  // ADD STOCK MODAL
  // ==========================================

  openAddStock(): void {

    this.editingProduct = null;

    this.productForm = {

      name: '',
      category: '',
      sku: '',
      stock: 0,
      price: 0

    };

    this.showModal = true;
  }

  // ==========================================
  // EDIT STOCK
  // ==========================================

  editStock(
    product: InventoryProduct
  ): void {

    this.editingProduct = product;

    this.productForm = {

      name:
        product.name,

      category:
        product.category,

      sku:
        product.sku,

      stock:
        product.stock,

      price:
        product.price
    };

    this.showModal = true;
  }

  // ==========================================
  // SAVE / UPDATE STOCK
  // ==========================================

  saveStock(): void {

    if (
      !this.productForm.name.trim()
      ||
      !this.productForm.category.trim()
      ||
      !this.productForm.sku.trim()
      ||
      this.productForm.stock < 0
      ||
      this.productForm.price <= 0
    ) {

      alert(
        'Please fill all inventory details.'
      );

      return;
    }

    // ==========================================
    // UPDATE EXISTING PRODUCT
    // ==========================================

    if (this.editingProduct) {

      const productId =
        this.editingProduct.id;

      console.log(
        'Updating product in database...',
        productId
      );

      this.productService
        .updateProduct(
          productId,
          {

            name:
              this.productForm.name.trim(),

            sku:
              this.productForm.sku.trim(),

            category:
              this.productForm.category.trim(),

            price:
              Number(
                this.productForm.price
              ),

            stock:
              Number(
                this.productForm.stock
              )
          }
        )
        .subscribe({

          next: (updatedProduct) => {

            console.log(
              'PRODUCT UPDATED IN DATABASE:',
              updatedProduct
            );

            const index =
              this.products.findIndex(
                product =>
                  product.id === productId
              );

            if (index !== -1) {

              this.products[index] = {

                ...this.products[index],

                name:
                  this.productForm.name.trim(),

                category:
                  this.productForm.category.trim(),

                sku:
                  this.productForm.sku.trim(),

                stock:
                  Number(
                    this.productForm.stock
                  ),

                price:
                  Number(
                    this.productForm.price
                  )
              };
            }

            window.dispatchEvent(
              new Event('productsUpdated')
            );

            this.closeModal();

            this.cdr.detectChanges();

            alert(
              'Product updated successfully!'
            );
          },

          error: (error) => {

            console.error(
              'Could not update product in database:',
              error
            );

            alert(
              'Could not update product in database.'
            );
          }
        });

      return;
    }

    // ==========================================
    // ADD NEW PRODUCT
    // ==========================================

    console.log(
      'Adding new product to database...'
    );

    this.productService
      .addProduct({

        name:
          this.productForm.name.trim(),

        sku:
          this.productForm.sku.trim(),

        category:
          this.productForm.category.trim(),

        price:
          Number(
            this.productForm.price
          ),

        stock:
          Number(
            this.productForm.stock
          )

      })
      .subscribe({

        next: (newProduct: any) => {

          console.log(
            'PRODUCT ADDED TO DATABASE:',
            newProduct
          );

          const product: InventoryProduct = {

            id:
              Number(
                newProduct.id ??
                newProduct.Id
              ),

            name:
              newProduct.name ??
              newProduct.Name ??
              this.productForm.name.trim(),

            category:
              newProduct.category ??
              newProduct.Category ??
              this.productForm.category.trim(),

            sku:
              newProduct.sku ??
              newProduct.SKU ??
              this.productForm.sku.trim(),

            stock:
              Number(
                newProduct.stock ??
                newProduct.Stock ??
                this.productForm.stock
              ),

            price:
              Number(
                newProduct.price ??
                newProduct.Price ??
                this.productForm.price
              )
          };

          this.products.push(product);

          window.dispatchEvent(
            new Event('productsUpdated')
          );

          this.closeModal();

          this.cdr.detectChanges();

          alert(
            'Product added successfully!'
          );
        },

        error: (error) => {

          console.error(
            'Could not add product to database:',
            error
          );

          alert(
            'Could not add product to database.'
          );
        }
      });
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  deleteStock(
    id: number
  ): void {

    if (
      !confirm(
        'Are you sure you want to delete this inventory item?'
      )
    ) {
      return;
    }

    console.log(
      'Deleting product from database...',
      id
    );

    this.productService
      .deleteProduct(id)
      .subscribe({

        next: () => {

          console.log(
            'PRODUCT DELETED FROM DATABASE:',
            id
          );

          this.products =
            this.products.filter(
              product =>
                product.id !== id
            );

          window.dispatchEvent(
            new Event('productsUpdated')
          );

          this.cdr.detectChanges();

          alert(
            'Product deleted successfully!'
          );
        },

        error: (error) => {

          console.error(
            'Could not delete product from database:',
            error
          );

          alert(
            'Could not delete product from database.'
          );
        }
      });
  }

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  closeModal(): void {

    this.showModal = false;

    this.editingProduct = null;
  }
}