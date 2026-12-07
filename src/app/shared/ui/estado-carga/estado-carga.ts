import { Component, computed, input } from '@angular/core';
import { GmIcono, GmIconoNombre } from '../icono/icono';

export type GmFaseCarga = 'lista' | 'subiendo' | 'procesando' | 'completada' | 'error';

const FASES: Record<GmFaseCarga, { texto: string; icono: GmIconoNombre }> = {
  lista: { texto: 'Lista para cargar', icono: 'pendiente' },
  subiendo: { texto: 'Subiendo', icono: 'subir' },
  procesando: { texto: 'Procesando', icono: 'sincronizar' },
  completada: { texto: 'Completada', icono: 'completada' },
  error: { texto: 'Con error', icono: 'error' },
};

/** <gm-estado-carga [fase]="fase()" /> */
@Component({
  selector: 'gm-estado-carga',
  imports: [GmIcono],
  host: { '[class]': 'fase()' },
  template: `<gm-icono [nombre]="datos().icono" /> {{ datos().texto }}`,
  styles: `
    :host {
      --tono: var(--marca);
      --tono-suave: var(--marca-suave);
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 4px;
      padding: 2px 10px;
      border-radius: var(--radio-pill);
      background: var(--tono-suave);
      color: var(--tono);
      font-size: var(--texto-sm);
      font-weight: var(--peso-semi);
    }
    :host(.lista) {
      --tono: var(--tinta-2);
      --tono-suave: var(--apagado);
    }
    :host(.completada) {
      --tono: var(--exito);
      --tono-suave: var(--exito-suave);
    }
    :host(.error) {
      --tono: var(--peligro);
      --tono-suave: var(--peligro-suave);
    }
  `,
})
export class GmEstadoCarga {
  readonly fase = input.required<GmFaseCarga>();
  protected readonly datos = computed(() => FASES[this.fase()]);
}
