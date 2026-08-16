import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'estoque',
        loadComponent: () =>
          import('./pages/estoque/estoque.component').then((m) => m.EstoqueComponent),
      },
      {
        path: 'veiculo/:id',
        loadComponent: () =>
          import('./pages/veiculo-detalhe/veiculo-detalhe.component').then(
            (m) => m.VeiculoDetalheComponent
          ),
      },
      {
        path: 'sobre',
        loadComponent: () =>
          import('./pages/sobre/sobre.component').then((m) => m.SobreComponent),
      },
      {
        path: 'contato',
        loadComponent: () =>
          import('./pages/contato/contato.component').then((m) => m.ContatoComponent),
      },
    ],
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./admin/login/login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/layout/layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./admin/dashboard/dashboard.component').then(
            (m) => m.AdminDashboardComponent
          ),
      },
      {
        path: 'veiculos',
        loadComponent: () =>
          import('./admin/veiculos-lista/veiculos-lista.component').then(
            (m) => m.VeiculosListaComponent
          ),
      },
      {
        path: 'veiculos/novo',
        loadComponent: () =>
          import('./admin/veiculo-form/veiculo-form.component').then(
            (m) => m.VeiculoFormComponent
          ),
      },
      {
        path: 'veiculos/:id',
        loadComponent: () =>
          import('./admin/veiculo-form/veiculo-form.component').then(
            (m) => m.VeiculoFormComponent
          ),
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./admin/usuarios/usuarios.component').then((m) => m.UsuariosComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
