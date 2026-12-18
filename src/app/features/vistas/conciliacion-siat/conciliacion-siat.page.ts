import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { GmBoton, GmEncabezado, GmFecha, GmRutaNavegacion, Pantalla } from '../../../shared/ui';
import { mensajeError } from '../../../shared/utils/errores';
import { cantidad, monto } from '../../../shared/utils/numeros';
import { ConciliacionFilaSiat, ConciliacionSiatResponse } from './data/conciliacion-siat.model';
import { ConciliacionSiatService } from './data/conciliacion-siat.service';

@Component({
  selector: 'gm-conciliacion-siat-page',
  imports: [GmEncabezado, GmFecha, GmBoton],
  templateUrl: './conciliacion-siat.page.html',
  styleUrl: './conciliacion-siat.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'gm-pagina' },
})
export class ConciliacionSiatPage {
  private readonly conciliacion = inject(ConciliacionSiatService);

  readonly esMovil = inject(Pantalla).esMovil;
  readonly rutanavegacion: GmRutaNavegacion[] = [{ etiqueta: 'Vistas' }, { etiqueta: 'Conciliación SIAT' }];

  readonly periodo = signal('');
  readonly resultado = signal<ConciliacionSiatResponse | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  readonly aviso = signal<string | null>(null);

  readonly dias = computed(() => Array.from({ length: this.resultado()?.diasMes ?? 0 }, (_, i) => i + 1));

  readonly cantidad = cantidad;
  readonly monto = monto;

  consultar(event: Event): void {
    event.preventDefault();
    const periodo = this.periodo();
    if (!/^\d{6}$/.test(periodo)) {
      this.error.set('Elige el periodo.');
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.aviso.set(null);
    this.conciliacion.consultar(periodo).subscribe({
      next: ({ data, mensaje }) => {
        const faltanDatos = !data.filas.length || !data.siat.cantidad;
        this.resultado.set(data);
        this.aviso.set(faltanDatos ? mensaje : null);
        this.cargando.set(false);
      },
      error: (error) => {
        this.resultado.set(null);
        this.error.set(error instanceof Error ? error.message : mensajeError(error, 'No se pudo generar la conciliación.'));
        this.cargando.set(false);
      },
    });
  }

  cantidadDia(fila: ConciliacionFilaSiat, dia: number): number {
    return fila.dias.find((d) => d.dia === dia)?.cantidad ?? 0;
  }
}
