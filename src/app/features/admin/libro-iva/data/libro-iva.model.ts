export interface PeriodoLibroIvaResponse {
  periodo: string;
  cantidad: number;
  monto: number;
}

export type EstadoCarga = 'PROCESANDO' | 'COMPLETADA' | 'ERROR' | 'FALLIDA' | 'RECHAZADA' | 'CANCELADA';

export interface CargaResponse {
  id: number;
  estado: EstadoCarga;
  mensaje?: string;
  nombreArchivo: string;
  fechaInicio: string;
  fechaFin?: string;
  porcentajeAvance: number;
  totalLineas: number;
  totalRegistros: number;
  procesados: number;
  insertados: number;
  rechazados: number;
  incompletos: number;
  ultimaLinea: number;
}
