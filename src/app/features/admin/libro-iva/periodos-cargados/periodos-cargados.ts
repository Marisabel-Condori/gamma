import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { GmIcono } from '../../../../shared/ui';
import { mensajeError } from '../../../../shared/utils/errores';
import { cantidad, monto } from '../../../../shared/utils/numeros';
import { CargasService } from '../data/cargas.service';
import { ImportacionService } from '../data/importacion.service';
import { DiaCargadoResponse, ResumenMesResponse } from '../data/libro-iva.model';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

interface DiasDelMes {
  cargando: boolean;
  error: string | null;
  dias: DiaCargadoResponse[];
}

/** Historial por mes: al abrir un mes muestra qué días tienen datos cargados. */
@Component({
  selector: 'gm-periodos-cargados',
  imports: [GmIcono],
  templateUrl: './periodos-cargados.html',
  styleUrl: './periodos-cargados.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GmPeriodosCargados {
  private readonly cargas = inject(CargasService);
  private readonly importacion = inject(ImportacionService);

  readonly meses = signal<ResumenMesResponse[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly abierto = signal<string | null>(null);
  readonly detalle = signal<Record<string, DiasDelMes>>({});

  readonly cantidad = cantidad;
  readonly monto = monto;

  constructor() {
    this.recargar();
    // Al terminar una importación cambian los totales y los días cargados.
    let faseAnterior = this.importacion.fase();
    effect(() => {
      const fase = this.importacion.fase();
      if (fase === 'completada' && faseAnterior !== 'completada') untracked(() => this.recargar());
      faseAnterior = fase;
    });
  }

  nombreMes(mes: string): string {
    const [numero, anio] = mes.split('-');
    return `${MESES[Number(numero) - 1] ?? numero} ${anio}`;
  }

  numeroDia(dia: string): number {
    return Number(dia.slice(0, 2));
  }

  diasConDatos(dias: DiaCargadoResponse[]): number {
    return dias.filter((d) => d.datos === 'S').length;
  }

  alternar(mes: string): void {
    if (this.abierto() === mes) {
      this.abierto.set(null);
      return;
    }
    this.abierto.set(mes);
    if (this.detalle()[mes]?.error) this.cargarDias(mes);
  }

  recargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.detalle.set({});
    this.cargas.resumen().subscribe({
      next: (meses) => {
        this.meses.set(meses);
        this.cargando.set(false);
        // Se traen los días de cada mes de una vez para mostrar el conteo sin desplegar.
        meses.forEach((resumen) => this.cargarDias(resumen.mes));
      },
      error: (error) => {
        this.error.set(mensajeError(error, 'No se pudo cargar el resumen de periodos.'));
        this.cargando.set(false);
      },
    });
  }

  private cargarDias(mes: string): void {
    this.guardar(mes, { cargando: true, error: null, dias: [] });
    this.cargas.resumenMes(mes).subscribe({
      next: (dias) => this.guardar(mes, { cargando: false, error: null, dias }),
      error: (error) =>
        this.guardar(mes, { cargando: false, error: mensajeError(error, 'No se pudieron cargar los días.'), dias: [] }),
    });
  }

  private guardar(mes: string, estado: DiasDelMes): void {
    this.detalle.update((actual) => ({ ...actual, [mes]: estado }));
  }
}
