export interface ConciliacionDiaSiat {
  dia: number;
  cantidad: number;
  monto: number;
  descuento: number;
}

export interface ConciliacionFilaSiat {
  origen: string;
  cantidad: number;
  monto: number;
  descuento: number;
  dias: ConciliacionDiaSiat[];
}

export interface ConciliacionSiatResponse {
  periodo: string;
  diasMes: number;
  filas: ConciliacionFilaSiat[];
  total: ConciliacionFilaSiat;
  siat: ConciliacionFilaSiat;
  diferencia: ConciliacionFilaSiat;
}
