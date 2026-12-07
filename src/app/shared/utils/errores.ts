import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

export function mensajeError(error: unknown, predeterminado: string): string {
  if (error instanceof TimeoutError) return 'El servidor tardó demasiado en responder.';
  if (!(error instanceof HttpErrorResponse)) return predeterminado;
  if (error.status === 0) return 'No se pudo conectar con el servidor.';

  const cuerpo = error.error;
  if (typeof cuerpo === 'string' && cuerpo.trim() && !cuerpo.trimStart().startsWith('<')) return cuerpo.trim();
  const mensaje = cuerpo?.mensaje || cuerpo?.message || cuerpo?.detalle || cuerpo?.error;
  if (typeof mensaje === 'string' && mensaje.trim()) return mensaje.trim();

  return `${predeterminado} (HTTP ${error.status}).`;
}
