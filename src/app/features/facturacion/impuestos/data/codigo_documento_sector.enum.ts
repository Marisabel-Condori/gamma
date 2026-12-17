export const CodigoDocumentoSector = {
  FACTURA_COMPRA_VENTA: 1,
  FACTURA_ALQUILER: 2,
  FACTURA_TELECOMUNICACIONES: 22,
  NOTA_CREDITO_DEBITO: 24,
  NOTA_DE_CONCILIACION: 29,
} as const;

export type CodigoDocumentoSector =
  (typeof CodigoDocumentoSector)[keyof typeof CodigoDocumentoSector];

export interface SistemaFacturador {
  idSistema: number;
  nombreSistema: string;
  codigoDocumentoSector: CodigoDocumentoSector;
}

export const SistemasFacturadores: SistemaFacturador[] = [
  {
    idSistema: 11,
    nombreSistema: 'GAMMA',
    codigoDocumentoSector: CodigoDocumentoSector.FACTURA_TELECOMUNICACIONES,
  },
  {
    idSistema: 12,
    nombreSistema: 'ALQUILER',
    codigoDocumentoSector: CodigoDocumentoSector.FACTURA_ALQUILER,
  },
];
