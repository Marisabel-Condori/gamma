import { Component, inject, OnInit, signal } from '@angular/core';
import { GmRutaNavegacion, GmEncabezado, GmColumna, Toast } from '../../../shared/ui';
import { ReactiveFormsModule } from '@angular/forms';
import { ServiciosTableModel } from '../../../core/models/servicios-table.model';
import { BuscarCuentas } from '../comun/buscar-cuentas/buscar-cuentas';
import { CliCuenta } from '../data/busqueda.model';
import { FacturasService } from '../impuestos/data/facturas.service';
import { finalize } from 'rxjs';
import { ServicioModelRequest } from '../impuestos/data/servicio.model';

@Component({
  selector: 'gm-publicidad.page',
  imports: [ReactiveFormsModule, GmEncabezado, BuscarCuentas],
  templateUrl: './publicidad.page.html',
  styleUrl: './publicidad.page.scss',
})
export class PublicidadPage implements OnInit {
  readonly rutanavegacion: GmRutaNavegacion[] = [
    { etiqueta: 'Facturación' },
    { etiqueta: 'Publicidad' },
  ];
  readonly cliente = signal<CliCuenta | null>(null);
  readonly filasProductos = signal<ServiciosTableModel[]>([]);
  private readonly facturasService = inject(FacturasService);

  ngOnInit(): void {
    this.loadData();
  }

  private readonly toast = inject(Toast);
  readonly isLoadingServicios = signal(true);
  loadData() {
    this.facturasService
      .serviciosPublicidad()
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
