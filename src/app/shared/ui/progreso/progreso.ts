import { Component, computed, input } from '@angular/core';

export type GmTonoProgreso = 'marca' | 'exito' | 'peligro';

/** <gm-progreso etiqueta="Avance de importación" [valor]="62" tono="exito" />
 */
@Component({
  selector: 'gm-progreso',
  host: { '[class]': 'tono()' },
  template: `
    @if (etiqueta()) {
      <p>
        {{ etiqueta() }}
        @if (!indeterminado()) {
          <strong>{{ porcentaje() }}%</strong>
        }
      </p>
    }
    <div
      class="barra"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-label]="etiqueta() || null"
      [attr.aria-valuenow]="indeterminado() ? null : porcentaje()"
    >
      <div class="relleno" [class.indeterminado]="indeterminado()" [style.width.%]="indeterminado() ? 100 : porcentaje()"></div>
    </div>
  `,
  styles: `
    :host {
      --tono: var(--marca);
      display: block;
    }
    :host(.exito) {
      --tono: var(--exito);
    }
    :host(.peligro) {
      --tono: var(--peligro);
    }
    p {
      margin-bottom: 6px;
      font-size: var(--texto-sm);
    }
    strong {
      font-variant-numeric: tabular-nums;
    }
    .barra {
      height: 8px;
      overflow: hidden;
      border-radius: var(--radio-pill);
      background: var(--apagado);
    }
    .relleno {
      height: 100%;
      background: var(--tono);
      transition: width 0.4s ease;
    }
    .relleno.indeterminado {
      opacity: 0.4;
    }
  `,
})
export class GmProgreso {
  readonly valor = input(0);
  readonly etiqueta = input<string>();
  readonly tono = input<GmTonoProgreso>('marca');
  readonly indeterminado = input(false);

  protected readonly porcentaje = computed(() => Math.min(100, Math.max(0, Math.floor(this.valor()))));
}
