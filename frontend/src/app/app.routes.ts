import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/catalogo/catalogo.component').then(m => m.CatalogoComponent) },
  { path: 'produto/:id', loadComponent: () => import('./features/catalogo/produto-detalhe.component').then(m => m.ProdutoDetalheComponent) },
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'registro', loadComponent: () => import('./features/auth/registro.component').then(m => m.RegistroComponent) },
  { path: 'carrinho', loadComponent: () => import('./features/carrinho/carrinho.component').then(m => m.CarrinhoComponent) },
  { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./features/carrinho/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'pedidos', canActivate: [authGuard], loadComponent: () => import('./features/pedidos/pedidos.component').then(m => m.PedidosComponent) },
  { path: 'admin', canActivate: [authGuard, adminGuard], loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent) },
  { path: '**', redirectTo: '' }
];
