import { Injectable, computed, inject, signal } from '@angular/core';
import { GmFaseCarga } from '../../../../shared/ui';
import { mensajeError } from '../../../../shared/utils/errores';
import { CargasService } from './cargas.service';
import { CargaResponse, EstadoCarga } from './libro-iva.model';

const MEGABYTE = 1024 * 1024;
const CADA_CUANTO = 5000;
const ESTADOS_FALLIDOS: EstadoCarga[] = ['ERROR', 'FALLIDA', 'RECHAZADA', 'CANCELADA'];

const fallida = (carga: CargaResponse) => ESTADOS_FALLIDOS.includes(carga.estado);
const terminada = (carga: CargaResponse) => carga.estado === 'COMPLETADA' || fallida(carga);

/** Estado de la importación del libro de ventas.
 *  si el usuario navega a otra pantalla, la subida y el seguimiento continúan
 */
@Injectable({ providedIn: 'root' })
export class ImportacionService {
  private readonly cargas = inject(CargasService);

  /** Archivo elegido que todavía no se subió. */
  private readonly pendiente = signal<File | null>(null);
  readonly archivo = signal<{ nombre: string; tamano: string } | null>(null);
  readonly subiendo = signal(false);
  readonly carga = signal<CargaResponse | null>(null);
  readonly errores = signal<string[]>([]);
  /** La subida falló o el backend informó que la importación falló. */
  readonly errorImportacion = signal<string | null>(null);
  readonly errorConexion = signal<string | null>(null);

  readonly fase = computed<GmFaseCarga>(() => {
    const carga = this.carga();
    if (this.subiendo()) return 'subiendo';
    if (this.errorImportacion() || (carga && fallida(carga))) return 'error';
    if (!carga) return 'lista';
    return carga.estado === 'COMPLETADA' ? 'completada' : 'procesando';
  });
  readonly enCurso = computed(() => this.fase() === 'subiendo' || this.fase() === 'procesando');

  private temporizador: ReturnType<typeof setTimeout> | undefined;

  preparar(archivo: File): string | null {
    if (this.enCurso()) return 'Espera a que termine la carga en curso.';
    if (!archivo.name.toLowerCase().endsWith('.zip')) return 'El archivo debe ser .zip.';
    clearTimeout(this.temporizador);
    this.pendiente.set(archivo);
    this.archivo.set({ nombre: archivo.name, tamano: `${(archivo.size / MEGABYTE).toFixed(1)} MB` });
    this.carga.set(null);
    this.errores.set([]);
    this.errorImportacion.set(null);
    this.errorConexion.set(null);
    return null;
  }

  quitar(): void {
    this.pendiente.set(null);
    this.archivo.set(null);
  }

  comenzar(): void {
    const archivo = this.pendiente();
    if (!archivo || this.enCurso()) return;
    this.pendiente.set(null);
    this.subiendo.set(true);
    this.cargas.subir(archivo).subscribe({
      next: (carga) => {
        this.subiendo.set(false);
        this.actualizar(carga);
      },
      error: (error) => {
        this.subiendo.set(false);
        this.errorImportacion.set(mensajeError(error, 'No se pudo subir el archivo.'));
      },
    });
  }

  private actualizar(carga: CargaResponse): void {
    this.carga.set(carga);
    this.errorConexion.set(null);
    if (fallida(carga)) this.errorImportacion.set(carga.mensaje || 'La importación terminó con error.');
    if (!terminada(carga)) {
      this.programarConsulta(carga.id);
    } else if (carga.rechazados > 0 || carga.incompletos > 0) {
      this.cargarErrores(carga.id);
    }
  }

  private programarConsulta(id: number): void {
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => this.consultar(id), CADA_CUANTO);
  }

  // Si la consulta falla se sigue intentando
  private consultar(id: number): void {
    this.cargas.consultar(id).subscribe({
      next: (carga) => this.actualizar(carga),
      error: (error) => {
        this.errorConexion.set(mensajeError(error, 'No se pudo consultar el avance.'));
        this.programarConsulta(id);
      },
    });
  }

  private cargarErrores(id: number): void {
    this.cargas.errores(id).subscribe({
      next: (errores) => this.errores.set(errores),
      error: (error) => this.errorConexion.set(mensajeError(error, 'No se pudo obtener la lista de filas rechazadas.')),
    });
  }
}
