export interface EmisionFacturaResponse {
  codigoDescripcion: string;
  codigoEstado: string;
  codigoRecepcion: string;
  cufs: Cuf[];
  idTransaccionCentral: number;
  mensajes: string[];
  transaccion: boolean;
}
export interface Cuf {
  codigoCliente: string;
  cuf: string;
  nroFactura: number;
}
