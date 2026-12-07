export interface ResumenMesResponse {
  mes: string;
  totalRegistros: number;
  importeTotal: number;
}

export interface DiaCargadoResponse {
  dia: string;
  datos: 'S' | 'N';
}

export interface EliminacionDiaResponse {
  dia: string;
  eliminados: number;
}

export interface EliminacionMesResponse {
  mes: string;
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
