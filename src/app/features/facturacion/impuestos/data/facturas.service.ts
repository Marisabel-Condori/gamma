import { inject, Injectable } from '@angular/core';
import { FacturacionModelRequest } from './facturas.model';
import { API_VORTEX_URL } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { ApiRespuesta } from '../../../../core/models/api-respuesta.model';
import { ServicioModelRequest } from './servicio.model';
import { EmisionFacturaResponse } from './emision_factura_response.model';

@Injectable({
  providedIn: 'root',
})
export class FacturasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_VORTEX_URL;

  emitir(datos: FacturacionModelRequest) {
    return this.http.post<ApiRespuesta<EmisionFacturaResponse>>(
      `${this.baseUrl}/facturas/emitir`,
      datos,
    );
  }

  serviciosAlquiler() {
    return this.http.get<ApiRespuesta<ServicioModelRequest[]>>(
      `${this.baseUrl}/facturas/servicios-alquiler`,
    );
  }

  serviciosCompraVenta() {
    return this.http.get<ApiRespuesta<ServicioModelRequest[]>>(
      `${this.baseUrl}/facturas/servicios-compra-venta`,
    );
  }

  serviciosPublicidad() {
    return this.http.get<ApiRespuesta<ServicioModelRequest[]>>(
      `${this.baseUrl}/facturas/servicios-publicidad`,
    );
  }

  serviciosTelecomunicaciones() {
    return this.http.get<ApiRespuesta<ServicioModelRequest[]>>(
      `${this.baseUrl}/facturas/servicios-telecomunicaciones`,
    );
  }
}
