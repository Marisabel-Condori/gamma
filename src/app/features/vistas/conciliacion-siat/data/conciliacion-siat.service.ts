import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';
import { API_VORTEX_URL, TIEMPO_ESPERA_API } from '../../../../../environments/environment';
import { ApiRespuesta } from '../../../../core/models/api-respuesta.model';
import { ConciliacionSiatResponse } from './conciliacion-siat.model';

@Injectable({ providedIn: 'root' })
export class ConciliacionSiatService {
  private readonly http = inject(HttpClient);

  consultar(periodo: string): Observable<ConciliacionSiatResponse> {
    return this.http
      .get<ApiRespuesta<ConciliacionSiatResponse>>(`${API_VORTEX_URL}/conciliaciones/conciliacion_facturas_SIAT`, {
        params: { periodo },
      })
      .pipe(
        timeout(TIEMPO_ESPERA_API),
        map((respuesta) => {
          if (!respuesta.exito) throw new Error(respuesta.mensaje || 'No se pudo generar la conciliación.');
          return respuesta.data;
        }),
      );
  }
}
