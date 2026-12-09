export type OrigenAcceso = 'MODULOS' | 'SISTEMAS_FACTURADORES';

export interface AccesoResponse {
  origen: OrigenAcceso;
  id: number;
  sistema: string;
  descripcion: string;
}

export type Modulo = 'SISTEMAS FACTURADORES' | 'PUNTOS DE VENTA' | 'VISTAS' | 'ADMIN' | 'FACTURACION A DEMANDA';
