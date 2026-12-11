import { Routes } from '@angular/router';
import { LayoutAcceso } from './core/layout/acceso/layout-acceso';
import { LayoutPrincipal } from './core/layout/principal/layout-principal';
import { authGuard } from './core/auth/auth.guard';
import { moduloGuard } from './core/auth/modulo.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LayoutAcceso,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/acceso/login/login.page').then((m) => m.LoginPage),
      },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: '',
    component: LayoutPrincipal,
    canActivateChild: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'sistemas-facturadores' },
      {
        path: 'inicio',
        loadComponent: () => import('./features/inicio/inicio.page').then((m) => m.InicioPage),
      },
      {
        path: 'sistemas-facturadores',
        canActivate: [moduloGuard('SISTEMAS FACTURADORES')],
        loadChildren: () =>
          import('./features/sistemas-facturadores/sistemas-facturadores.routes').then(
            (m) => m.SISTEMAS_ROUTES,
          ),
      },
      {
        path: 'vistas/conciliacion-siat',
        canActivate: [moduloGuard('VISTAS')],
        data: { paginaAncha: true },
        loadComponent: () =>
          import('./features/vistas/conciliacion-siat/conciliacion-siat.page').then(
            (m) => m.ConciliacionSiatPage,
          ),
      },
      {
        path: 'vistas/conciliar-prepago',
        canActivate: [moduloGuard('VISTAS')],
        data: { paginaAncha: true },
        loadComponent: () =>
          import('./features/vistas/conciliar-prepago/conciliar-prepago.page').then(
            (m) => m.ConciliarPrepagoPage,
          ),
      },
      {
        path: 'vistas/conciliar-postpago',
        canActivate: [moduloGuard('VISTAS')],
        data: { paginaAncha: true },
        loadComponent: () =>
          import('./features/vistas/conciliar-postpago/conciliar-postpago.page').then(
            (m) => m.ConciliarPostpagoPage,
          ),
      },
      {
        path: 'admin/buscar-factura',
        canActivate: [moduloGuard('ADMIN')],
        data: { paginaAncha: true },
        loadComponent: () =>
          import('./features/admin/buscar-factura/buscar-factura.page').then(
            (m) => m.BuscarFacturaPage,
          ),
      },
      {
        path: 'admin/libro-iva',
        canActivate: [moduloGuard('ADMIN')],
        loadComponent: () =>
          import('./features/admin/libro-iva/libro-iva.page').then((m) => m.LibroIvaPage),
      },
      {
        path: 'puntos-de-venta',
        canActivate: [moduloGuard('PUNTOS DE VENTA')],
        loadComponent: () =>
          import('./features/sistemas-facturadores/puntos-venta/puntos-venta-sistemas.page').then(
            (m) => m.PuntosVentaSistemasPage,
          ),
      },
      {
        path: 'puntos-de-venta/:codigoSucursal',
        canActivate: [moduloGuard('PUNTOS DE VENTA')],
        loadComponent: () =>
          import('./features/sistemas-facturadores/puntos-venta/puntos-venta-sistemas.page').then(
            (m) => m.PuntosVentaSistemasPage,
          ),
      },
      {
        path: 'facturacion/impuestos',
        canActivate: [moduloGuard('FACTURACION A DEMANDA')],
        loadComponent: () =>
          import('./features/facturacion/impuestos/impuestos.page').then((m) => m.ImpuestosPage),
      },
      {
        path: 'facturacion/publicidad',
        canActivate: [moduloGuard('FACTURACION A DEMANDA')],
        loadComponent: () =>
          import('./features/facturacion/publicidad/publicidad.page').then((m) => m.PublicidadPage),
      },
      {
        path: 'facturacion/alquiler',
        canActivate: [moduloGuard('FACTURACION A DEMANDA')],
        loadComponent: () =>
          import('./features/facturacion/alquiler/alquiler.page').then((m) => m.AlquilerPage),
      },
      {
        path: 'facturacion/telecomunicaciones',
        canActivate: [moduloGuard('FACTURACION A DEMANDA')],
        loadComponent: () =>
          import('./features/facturacion/telecomunicaciones/telecomunicaciones.page').then(
            (m) => m.TelecomunicacionesPage,
          ),
      },
      {
        path: 'facturacion/compra-venta',
        canActivate: [moduloGuard('FACTURACION A DEMANDA')],
        loadComponent: () =>
          import('./features/facturacion/compra-venta/compra-venta.page').then(
            (m) => m.CompraVentaPage,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
