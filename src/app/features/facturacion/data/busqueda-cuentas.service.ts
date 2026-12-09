import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_VORTEX_URL } from '../../../../environments/environment';
import { ApiRespuesta } from '../../../core/models/api-respuesta.model';
import { BusquedaModelRequest, CliCuenta } from './busqueda.model';

@Injectable({
  providedIn: 'root',
})
export class BusquedaCuentasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_VORTEX_URL;

  buscar(datos: BusquedaModelRequest) {
    return this.http.post<ApiRespuesta<CliCuenta[]>>(`${this.baseUrl}/buscador/cuentas`, datos);
  }
}
