import { Routes } from '@angular/router';
import { Team } from './team/team';

import { Dashboard } from './dashboard/dashboard';
import { Products } from './products/products';
import { Customers } from './customers/customers';
import { Orders } from './orders/orders';
import { Inventory } from './inventory/inventory';
import { SalesReports } from './sales-reports/sales-reports';
import { Settings } from './settings/settings';
import { Login } from './login/login';
import { authGuard } from './auth.guard';

export const routes: Routes = [

  // PUBLIC LOGIN
  {
    path: 'login',
    component: Login
  },

  // PROTECTED BUSINESS SYSTEM
{
  path: '',
  component: Dashboard,
  canActivate: [authGuard],
  pathMatch: 'full'
},

  {
    path: 'products',
    component: Products,
    canActivate: [authGuard]
  },

  {
    path: 'customers',
    component: Customers,
    canActivate: [authGuard]
  },

  {
    path: 'orders',
    component: Orders,
    canActivate: [authGuard]
  },

  {
    path: 'inventory',
    component: Inventory,
    canActivate: [authGuard]
  },

  {
    path: 'sales-reports',
    component: SalesReports,
    canActivate: [authGuard]
  },

  {
  path: 'team',
  component: Team,
  canActivate: [authGuard]
},

  {
    path: 'settings',
    component: Settings,
    canActivate: [authGuard]
  }

];