import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  GmBoton,
  GmEncabezado,
  GmEstadoCarga,
  GmIcono,
  GmProgreso,
  GmRutaNavegacion,
  GmTonoProgreso,
  Toast,
} from '../../../shared/ui';
import { cantidad } from '../../../shared/utils/numeros';
import { ImportacionService } from './data/importacion.service';
import { GmPeriodosCargados } from './periodos-cargados/periodos-cargados';

@Component({
  selector: 'gm-libro-iva-page',
  imports: [GmEncabezado, GmBoton, GmIcono, GmEstadoCarga, GmProgreso, GmPeriodosCargados],
  templateUrl: './libro-iva.page.html',
  styleUrl: './libro-iva.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'gm-pagina' },
})
export class LibroIvaPage {
  private readonly toast = inject(Toast);
  readonly importacion = inject(ImportacionService);

  readonly rutanavegacion: GmRutaNavegacion[] = [{ etiqueta: 'Admin' }, { etiqueta: 'Libro IVA' }];

  readonly arrastrando = signal(false);
  readonly cantidad = cantidad;
  readonly tono = computed<GmTonoProgreso>(() => {
    const fase = this.importacion.fase();
    return fase === 'completada' ? 'exito' : fase === 'error' ? 'peligro' : 'marca';
  });

  elegirArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (archivo) this.preparar(archivo);
  }

  arrastrar(event: DragEvent): void {
    event.preventDefault();
    if (!this.importacion.enCurso()) this.arrastrando.set(true);
  }

  salirArrastre(event: DragEvent): void {
    const zona = event.currentTarget as HTMLElement;
    if (!zona.contains(event.relatedTarget as Node | null)) this.arrastrando.set(false);
  }

  soltar(event: DragEvent): void {
    event.preventDefault();
    this.arrastrando.set(false);
    const archivo = event.dataTransfer?.files[0];
    if (archivo) this.preparar(archivo);
  }

  private preparar(archivo: File): void {
    const problema = this.importacion.preparar(archivo);
    if (problema) this.toast.mostrar(problema);
  }
}
