import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { Observable } from 'rxjs';
import { Confirmar, GmBoton, GmIcono, Toast } from '../../../../shared/ui';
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
  imports: [GmIcono, GmBoton],
  templateUrl: './periodos-cargados.html',
  styleUrl: './periodos-cargados.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GmPeriodosCargados {
  private readonly cargas = inject(CargasService);
  private readonly importacion = inject(ImportacionService);
  private readonly confirmar = inject(Confirmar);
  private readonly toast = inject(Toast);

  readonly meses = signal<ResumenMesResponse[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly abierto = signal<string | null>(null);
  readonly detalle = signal<Record<string, DiasDelMes>>({});
  readonly eliminando = signal<string | null>(null);

  readonly cantidad = cantidad;
  readonly monto = monto;

  constructor() {
    this.recargar();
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

  eliminarDia(dia: string): Promise<void> {
    return this.eliminar(dia, {
      titulo: 'Eliminar datos del día',
      mensaje: `Se eliminarán todos los registros cargados del ${dia}. Esta acción no se puede deshacer.`,
      peticion: () => this.cargas.eliminarDia(dia),
      exito: (respuesta) => `Se eliminaron ${cantidad(respuesta.eliminados)} registros del ${respuesta.dia}.`,
      error: `No se pudieron eliminar los datos del ${dia}.`,
    });
  }

  eliminarMes(mes: string): Promise<void> {
    const nombre = this.nombreMes(mes);
    return this.eliminar(mes, {
      titulo: 'Eliminar datos del mes',
      mensaje: `Se eliminarán todos los registros cargados de ${nombre}. Esta acción no se puede deshacer.`,
      peticion: () => this.cargas.eliminarMes(mes),
      exito: () => `Se eliminaron los datos de ${nombre}.`,
      error: `No se pudieron eliminar los datos de ${nombre}.`,
    });
  }

  private async eliminar<T>(
    clave: string,
    opciones: { titulo: string; mensaje: string; peticion: () => Observable<T>; exito: (respuesta: T) => string; error: string },
  ): Promise<void> {
    if (this.importacion.enCurso()) {
      this.toast.mostrar('Espera a que termine la importación en curso.');
      return;
    }
    const si = await this.confirmar.preguntar({
      titulo: opciones.titulo,
      mensaje: opciones.mensaje,
      aceptar: 'Eliminar',
      peligro: true,
    });
    if (!si) return;
    this.eliminando.set(clave);
    opciones.peticion().subscribe({
      next: (respuesta) => {
        this.eliminando.set(null);
        this.toast.mostrar(opciones.exito(respuesta));
        this.recargar();
      },
      error: (error) => {
        this.eliminando.set(null);
        this.toast.mostrar(mensajeError(error, opciones.error));
      },
    });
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
