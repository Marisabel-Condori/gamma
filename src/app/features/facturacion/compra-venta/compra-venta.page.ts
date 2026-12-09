import { Component, inject, OnInit, signal } from '@angular/core';
import { GmEncabezado, GmRutaNavegacion, Toast } from '../../../shared/ui';
import { ReactiveFormsModule } from '@angular/forms';
import { ServiciosTableModel } from '../../../core/models/servicios-table.model';
import { BuscarCuentas } from '../comun/buscar-cuentas/buscar-cuentas';
import { BusquedaCuentasService } from '../data/busqueda-cuentas.service';
import { CliCuenta } from '../data/busqueda.model';
import { FacturasService } from '../impuestos/data/facturas.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'gm-compra-venta.page',
  imports: [ReactiveFormsModule, GmEncabezado, BuscarCuentas],
  templateUrl: './compra-venta.page.html',
  styleUrl: './compra-venta.page.scss',
})
export class CompraVentaPage implements OnInit {
  readonly rutanavegacion: GmRutaNavegacion[] = [
    { etiqueta: 'Facturación' },
    { etiqueta: 'Compra y venta' },
  ];
  readonly cliente = signal<CliCuenta | null>(null);
  readonly filasProductos = signal<ServiciosTableModel[]>([
    {
      idServicio: 1,
      codigoServicio: 'FODCYV',
      idUnidadDeMedida: 1,
      unidadDeMedida: 'Unidad (Servicios)',
      descripcion: '',
      monto: '',
    },
  ]);
  private readonly facturasService = inject(FacturasService);

  ngOnInit(): void {
    this.loadData();
  }
  private readonly toast = inject(Toast);
  readonly isLoadingServicios = signal(true);
  loadData() {
    this.facturasService
      .serviciosCompraVenta()
      .pipe(
        finalize(() => {
          this.isLoadingServicios.set(false);
        }),
      )
      .subscribe({
        next: (res) => {
          this.filasProductos.set(
            res.data.map((e) => {
              return {
                idServicio: e.idHomologacionProducto,
                codigoServicio: e.codigo,
                idUnidadDeMedida: e.idUnidadMedida,
                unidadDeMedida: e.unidadMedida,
                descripcion: '',
                monto: '',
              };
            }),
          );
        },
        error: (err) => {
          this.toast.mostrar('Error al cargar los servicios');
        },
      });
  }
}
