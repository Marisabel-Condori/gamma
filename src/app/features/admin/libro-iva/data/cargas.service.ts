import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { API_VORTEX_SERVICE_URL, TIEMPO_ESPERA_API } from '../../../../../environments/environment';
import { CargaResponse, DiaCargadoResponse, EliminacionDiaResponse, EliminacionMesResponse, ResumenMesResponse } from './libro-iva.model';

const URL = `${API_VORTEX_SERVICE_URL}/cargas`;

@Injectable({ providedIn: 'root' })
export class CargasService {
  private readonly http = inject(HttpClient);

  subir(archivo: File): Observable<CargaResponse> {
    return this.http.post<CargaResponse>(URL, archivo, {
      headers: { 'Nombre-Archivo': archivo.name, 'Content-Type': 'application/octet-stream' },
    });
  }

  consultar(id: number): Observable<CargaResponse> {
    return this.http.get<CargaResponse>(`${URL}/${id}`).pipe(timeout(TIEMPO_ESPERA_API));
  }

  errores(id: number): Observable<string[]> {
    return this.http.get<string[]>(`${URL}/${id}/errores`).pipe(timeout(TIEMPO_ESPERA_API));
  }

  resumen(): Observable<ResumenMesResponse[]> {
    return this.http.get<ResumenMesResponse[]>(`${URL}/resumen`).pipe(timeout(TIEMPO_ESPERA_API));
  }

  resumenMes(mes: string): Observable<DiaCargadoResponse[]> {
    return this.http.get<DiaCargadoResponse[]>(`${URL}/resumen/${mes}`).pipe(timeout(TIEMPO_ESPERA_API));
  }

  eliminarDia(dia: string): Observable<EliminacionDiaResponse> {
    return this.http.delete<EliminacionDiaResponse>(`${URL}/dia/${dia}`);
  }

  eliminarMes(mes: string): Observable<EliminacionMesResponse> {
    return this.http.delete<EliminacionMesResponse>(`${URL}/mes/${mes}`);
  }
}
