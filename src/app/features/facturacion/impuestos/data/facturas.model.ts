export interface FacturacionModelRequest {
  puntoVenta: string;
  sucursal: string;
  codigoSistemaEntel: string;
  codigoDocumentoSector: number;
  documentos: DocumentoModel[];
}

export interface DocumentoModel {
  cabecera: CabeceraModel;
  detalles: DetallesModel[];
  datosAdicionales: DatosAdicionalesModel[];
  mediosContacto: MediosContactoModel[];
}

export interface CabeceraModel {
  codigoCliente: string;
  tipoDocumentoIdentidad: string;
  nombreRazonSocial: string;
  numeroDocumento: string;
  complemento: string;
  metodoPago: string;
  moneda: string;
  montoTotalMoneda: number;
  numeroTarjeta: number | null;
  tipoCambio: number;
  codigoExcepcion: number;
  montoTotalConciliado: number;
  creditoFiscalIva: number;
  debitoFiscalIva: number;
  operador: string;
  direccionCliente: string | null;
  subTotalNeto: number;
  totalPrecioNeto: number;
  iva: number;
  montoaPagar: number;
  periodoFacturado: string;
  descuentoAdicional: number;
}

export interface DetallesModel {
  cantidad: number;
  codigoProducto: string;
  descripcion: string;
  montoDescuento: number;
  precioNetoUnitario: number;
  subTotal: number;
  codigoUnidadMedida: string;
  numeroImei: string | null;
  numeroSerie: string | null;
  datosAdicionales: DatosAdicionalesModel[];
}

export interface MediosContactoModel {
  tipoContacto: string;
  valor: string;
}

export interface DatosAdicionalesModel {
  codigo: string;
  valor: string;
}
