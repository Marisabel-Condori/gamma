import { Component, computed, inject, input, model, signal } from '@angular/core';
import {
  GmBoton,
  GmCelda,
  GmColumna,
  GmIcono,
  GmOpcionesControl,
  GmRutaNavegacion,
  GmTabla,
  GmTexto,
  GmTextoControl,
  Toast,
} from '../../../../shared/ui';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { opcionesBusqueda } from '../../../../core/models/opciones_busqueda.model';
import { ServiciosTableModel } from '../../../../core/models/servicios-table.model';
import { GmSeleccionarCuenta } from '../seleccionar-cuenta/seleccionar-cuenta';
import { GmOpcion } from '../../../../shared/ui/opciones/opciones';
import { BusquedaCuentasService } from '../../data/busqueda-cuentas.service';
import { finalize } from 'rxjs';
import { CliCuenta } from '../../data/busqueda.model';

export const COLUMNAS: GmColumna<ServiciosTableModel>[] = [
  {
    id: 'codigoServicio',
    titulo: 'CÓDIGO SERVICIO',
    destacar: true,
    movil: 'titulo',
    valor: (p) => p.codigoServicio,
  },
  {
    id: 'unidadDeMedida',
    titulo: 'UNIDAD DE MEDIDA',
    valor: (p) => p.unidadDeMedida,
    movil: 'subtitulo',
  },
  {
    id: 'descripcion',
    titulo: 'DESCRIPCIÓN',
    alinear: 'fin',
    valor: (p) => p.descripcion,
    etiquetaMovil: 'Unidad',
  },
  {
    id: 'monto',
    titulo: 'MONTO',
    alinear: 'fin',
    valor: (p) => p.monto,
    etiquetaMovil: 'Cantidad',
  },
];

export type CampoFila = 'codigoServicio' | 'unidadDeMedida' | 'descripcion' | 'monto';

export const CAMPOS_FILA: { campo: CampoFila; nombre: string }[] = [
  { campo: 'codigoServicio', nombre: 'código de servicio' },
  { campo: 'unidadDeMedida', nombre: 'unidad de medida' },
  { campo: 'descripcion', nombre: 'descripción' },
  { campo: 'monto', nombre: 'monto válido' },
];

export function campoValido(fila: ServiciosTableModel, campo: CampoFila): boolean {
  if (campo === 'monto') {
    const monto = Number(fila.monto);
    return fila.monto?.toString().trim() !== '' && Number.isFinite(monto) && monto > 0;
  }
  return !!fila[campo]?.trim();
}
@Component({
  selector: 'gm-buscar-cuentas',
  imports: [
    ReactiveFormsModule,
    GmOpcionesControl,
    GmBoton,
    GmIcono,
    GmTextoControl,
    GmTabla,
    GmTexto,
    GmCelda,
    GmSeleccionarCuenta,
  ],
  templateUrl: './buscar-cuentas.html',
  styleUrl: './buscar-cuentas.scss',
})
export class BuscarCuentas {
  readonly rutanavegacion = input.required<GmRutaNavegacion[]>();
  readonly filasProductos = model.required<ServiciosTableModel[]>();
  readonly isLoadingData = input.required<Boolean>();
  readonly cliente = model<CliCuenta | null>(null);

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly toast = inject(Toast);
  private readonly busquedaCuentasService = inject(BusquedaCuentasService);

  readonly formulario = this.fb.group({
    tipoBusqueda: ['CUENTA', Validators.required],
    busqueda: ['', Validators.required],
  });
  readonly tiposOpcionesBusqueda: GmOpcion[] = opcionesBusqueda;
  readonly cuentasEncontradas = signal<CliCuenta[] | null>(null);
  readonly buscando = signal(false);
  readonly columnas = COLUMNAS;
  readonly intentoEmitir = signal(false);
  readonly erroresEmision = computed(() => {
    const errores: string[] = [];
    const cliente = this.cliente();
    if (!cliente) {
      errores.push('Busca una cuenta o documento antes de emitir.');
    } else {
      const faltantes = [
        !cliente.razonSocial?.trim() && 'razón social',
        !cliente.cliente?.trim() && 'código de cliente',
        !cliente.cuenta?.trim() && 'código de cuenta',
      ].filter(Boolean);
      if (faltantes.length) errores.push(`Faltan datos del cliente: ${faltantes.join(', ')}.`);
    }
    const filas = this.filasProductos();
    if (!filas.length) errores.push('Adiciona al menos un servicio.');
    filas.forEach((fila, i) => {
      const faltantes = CAMPOS_FILA.filter((c) => !campoValido(fila, c.campo)).map((c) => c.nombre);
      if (faltantes.length) {
        errores.push(`Ingresa una ${faltantes.join(', ')}.`);
      }
    });
    return errores;
  });

  campoInvalido(fila: ServiciosTableModel, campo: CampoFila): boolean {
    return this.intentoEmitir() && !campoValido(fila, campo);
  }

  onEmitir() {
    this.intentoEmitir.set(true);
    if (this.erroresEmision().length) return;
    const factura = { cliente: this.cliente(), servicios: this.filasProductos() };
    console.log('Factura de publicidad a emitir:', factura);
    this.toast.mostrar('Pendiente emitir factura.');
  }

  async onSubmit() {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;
    const { tipoBusqueda, busqueda } = this.formulario.getRawValue();

    this.cliente.set(null);
    this.buscando.set(true);
    this.busquedaCuentasService
      .buscar({ tipoBusqueda: tipoBusqueda, busqueda: busqueda })
      .pipe(
        finalize(() => {
          this.buscando.set(false);
        }),
      )
      .subscribe({
        next: (res) => {
          if (!res.data.length) {
            const que = tipoBusqueda === 'DOCUMENTO' ? 'el documento' : 'la cuenta';
            this.toast.mostrar(`No se encontraron resultados para ${que} ${busqueda.trim()}.`);
          } else if (res.data.length === 1) {
            this.cliente.set(res.data[0]);
            this.cuentasEncontradas.set(null);
          } else {
            this.cuentasEncontradas.set(res.data);
          }
        },
        error: (err) => {
          this.toast.mostrar('No se pudo buscar la cuenta. Intenta nuevamente.');
        },
      });
  }

  elegirCuenta(cuenta: CliCuenta) {
    this.cliente.set(cuenta);
    this.cuentasEncontradas.set(null);
  }

  onLimpiar() {
    this.formulario.reset();
    this.cliente.set(null);
    this.cuentasEncontradas.set(null);
    this.intentoEmitir.set(false);
    this.filasProductos.update((filas) => filas.map((f) => ({ ...f, descripcion: '', monto: '' })));
  }
  actualizarFila(idServicio: number, cambios: Partial<ServiciosTableModel>) {
    this.filasProductos.update((filas) =>
      filas.map((f) => (f.idServicio === idServicio ? { ...f, ...cambios } : f)),
    );
  }
}
