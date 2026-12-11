import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  GmRutaNavegacion,
  GmEncabezado,
  GmSeccion,
  Toast,
  GmBoton,
  GmIcono,
  GmOpcionLista,
  GmTabla,
  GmColumna,
  GmCelda,
  GmTextoControl,
  GmListaControl,
  GmOpcionesControl,
  GmTarjetaControl,
  GmModal,
  GmTexto,
} from '../../../shared/ui';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MulticentrosService } from '../../sistemas-facturadores/homologaciones/multicentros/data/multicentros.service';
import { catchError, combineLatest, finalize, of, pipe, startWith } from 'rxjs';
import { HomologacionSucursalApiResponse } from '../../sistemas-facturadores/homologaciones/multicentros/data/multicentros.model';
import { GmOpcion } from '../../../shared/ui/opciones/opciones';
import { HomologacionCatalogoService } from '../../sistemas-facturadores/homologaciones/comun/homologacion-catalogo.service';
import { DOCUMENTO_IDENTIFICACION } from '../../sistemas-facturadores/homologaciones/documento-identificacion/documento-identificacion.config';
import { ProductosTableModel } from './data/productos.model';
import { HomologacionProductosService } from '../../sistemas-facturadores/data/homologacion-productos.service';
import { UNIDADES_MEDIDA } from '../../sistemas-facturadores/homologaciones/unidades-medida/unidades-medida.config';
import { MONEDAS } from '../../sistemas-facturadores/homologaciones/monedas/monedas.config';
import { METODOS_PAGO } from '../../sistemas-facturadores/homologaciones/metodos-pago/metodos-pago.config';
import { casosEspeciales } from './data/casos_especiales.model';
import { tiposNitInvalido } from './data/tipos_nit_invalido.model';
import { FacturasService } from './data/facturas.service';
import { DetallesModel, FacturacionModelRequest, MediosContactoModel } from './data/facturas.model';
import { Router } from '@angular/router';

const COLUMNAS: GmColumna<ProductosTableModel>[] = [
  { id: 'codigo', titulo: 'Código', destacar: true, movil: 'titulo' },
  {
    id: 'descripcion',
    titulo: 'Descripción',
    valor: (p) => p.descripcion,
    movil: 'subtitulo',
  },
  {
    id: 'unidad',
    titulo: 'Unidad',
    alinear: 'fin',
    valor: (p) => p.unidadDeMedida,
    etiquetaMovil: 'Unidad',
  },
  {
    id: 'cantidad',
    titulo: 'Cantidad',
    alinear: 'fin',
    valor: (p) => p.cantidad,
    etiquetaMovil: 'Cantidad',
  },
  {
    id: 'precio_unitario',
    titulo: 'Precio unitario',
    alinear: 'fin',
    valor: (p) => p.precioUnitario,
    etiquetaMovil: 'Precio unitario',
  },
  {
    id: 'monto_descuento',
    titulo: 'Monto descuento',
    alinear: 'fin',
    valor: (p) => p.descuento,
    etiquetaMovil: 'Descuento',
  },
  {
    id: 'subtotal',
    titulo: 'Subtotal',
    alinear: 'fin',
    valor: (p) => (Number(p.cantidad) * Number(p.precioUnitario) - Number(p.descuento)).toFixed(2),
    etiquetaMovil: 'Subtotal',
  },
  { id: 'acciones', titulo: 'Acciones', ancho: '90px', alinear: 'centro', movil: 'pie-fin' },
];
const NUMERO = /^\d+(\.\d{1,2})?$/;
const SOLO_DIGITOS = /^\d+$/;
const MENSAJE_MONTO = { pattern: 'Número con hasta 2 decimales' };
const MENSAJE_DIGITOS = { pattern: 'Solo dígitos' };
const mayorACero: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.value === '' || Number(control.value) > 0 ? null : { mayorACero: true };
const descuentoDentroDelSubtotal: ValidatorFn = (
  grupo: AbstractControl,
): ValidationErrors | null => {
  const { cantidad, precioUnitario, descuento } = grupo.value;
  if (!cantidad || !precioUnitario || !descuento) return null;
  return Number(descuento) > Number(cantidad) * Number(precioUnitario)
    ? { descuentoExcede: true }
    : null;
};

@Component({
  selector: 'gm-impuestos.page',
  imports: [
    ReactiveFormsModule,
    GmEncabezado,
    GmSeccion,
    GmBoton,
    GmIcono,
    GmTabla,
    GmCelda,
    GmTextoControl,
    GmListaControl,
    GmOpcionesControl,
    GmTarjetaControl,
    GmModal,
    GmTexto,
  ],
  templateUrl: './impuestos.page.html',
  styleUrl: './impuestos.page.scss',
})
export class ImpuestosPage implements OnInit {
  //todo cambiar esto para ser parametrico por el momento listar solo los multicentros del gamma
  readonly sistemaFacturador = signal(12);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly multicentrosService = inject(MulticentrosService);
  private readonly homologacionesCatalogosService = inject(HomologacionCatalogoService);
  private readonly homologacionProductosService = inject(HomologacionProductosService);
  private readonly facturasService = inject(FacturasService);

  readonly mensajeMonto = MENSAJE_MONTO;
  readonly mensajeDigitos = MENSAJE_DIGITOS;
  readonly mensajeMayorACero = { ...MENSAJE_MONTO, mayorACero: 'Debe ser mayor a 0' };

  readonly rutanavegacion: GmRutaNavegacion[] = [
    { etiqueta: 'Facturación' },
    { etiqueta: 'Impuestos' },
  ];

  readonly formulario = this.fb.group({
    codigoSucursal: ['', Validators.required],
    codigoCliente: ['', Validators.required],
    tipoCasoEspecial: ['NINGUNO', Validators.required],
    razonSocial: ['', Validators.required],
    codigoTipoDocumento: ['', Validators.required],
    numeroDocumento: ['', Validators.required],
    complemento: ['', Validators.maxLength(2)],
    tipoNitInvalido: ['0', Validators.required],
    periodo: ['', Validators.required],
    correoElectronico: ['', Validators.email],
    numeroCelular: ['', Validators.pattern(SOLO_DIGITOS)],
    productos: this.fb.array<ProductosTableModel>([], Validators.required),
    codigoMoneda: ['', Validators.required],
    tipoCambio: ['', [Validators.required, Validators.pattern(NUMERO), mayorACero]],
    codigoMetodoPago: ['', Validators.required],
    numeroTarjeta: ['', Validators.pattern(SOLO_DIGITOS)],
    subTotal: ['', [Validators.required, Validators.pattern(NUMERO)]],
    descuento: [0.0, Validators.pattern(NUMERO)],
    montoTotal: [0.0, [Validators.required, Validators.pattern(NUMERO)]],
  });
  readonly formularioProducto = this.fb.group(
    {
      codigoProducto: ['', Validators.required],
      codigoUnidadMedida: ['', Validators.required],
      cantidad: ['', [Validators.required, Validators.pattern(NUMERO), mayorACero]],
      precioUnitario: ['', [Validators.required, Validators.pattern(NUMERO), mayorACero]],
      descuento: ['', Validators.pattern(NUMERO)],
    },
    { validators: descuentoDentroDelSubtotal },
  );

  get productos() {
    return this.formulario.controls.productos;
  }

  readonly filasProductos = toSignal(this.productos.valueChanges, {
    initialValue: this.productos.getRawValue(),
  });
  readonly columnas = COLUMNAS;
  readonly guardando = signal(false);
  readonly intentoEmitir = signal(false);
  readonly errorProducto = signal<string | null>(null);
  readonly tiposCasosEspeciales: GmOpcion[] = casosEspeciales;
  readonly tiposNitInvalido: GmOpcion[] = tiposNitInvalido;
  readonly isLoadingMulticentros = signal<boolean>(true);
  readonly isLoadingTiposDeDocumento = computed(() => this.listadoTiposDeDocumento.isLoading());
  readonly isLoadingProductos = computed(() => this.listadoProductosHomologados.isLoading());
  readonly isLoadingUnidadesDeMedida = computed(() => this.listadoUnidadDeMedida.isLoading());
  readonly isLoadingMoneda = computed(() => this.listadoMoneda.isLoading());
  readonly isLoadingMetodoPago = computed(() => this.listadoMetodosDePago.isLoading());
  readonly isSubmitting = signal<boolean>(false);

  readonly mostrarAlertaExito = signal<boolean>(false);

  private readonly listadoTiposDeDocumento = this.homologacionesCatalogosService.listar(
    DOCUMENTO_IDENTIFICACION,
    () => this.sistemaFacturador(),
  );
  private readonly listadoProductosHomologados = this.homologacionProductosService.listar(() =>
    this.sistemaFacturador(),
  );
  private readonly listadoUnidadDeMedida = this.homologacionesCatalogosService.listar(
    UNIDADES_MEDIDA,
    () => this.sistemaFacturador(),
  );
  private readonly listadoMoneda = this.homologacionesCatalogosService.listar(MONEDAS, () =>
    this.sistemaFacturador(),
  );
  private readonly listadoMetodosDePago = this.homologacionesCatalogosService.listar(
    METODOS_PAGO,
    () => this.sistemaFacturador(),
  );
  private readonly multicentrosHomologados = signal<HomologacionSucursalApiResponse[]>([]);
  private readonly tiposDeDocumentoHomologados = computed(() =>
    this.listadoTiposDeDocumento.hasValue()
      ? (this.listadoTiposDeDocumento.value()?.data ?? [])
      : [],
  );
  private readonly productosHomologados = computed(() =>
    this.listadoProductosHomologados.hasValue()
      ? (this.listadoProductosHomologados.value()?.data ?? [])
      : [],
  );
  private readonly monedasHomologados = computed(() =>
    this.listadoMoneda.hasValue() ? (this.listadoMoneda.value()?.data ?? []) : [],
  );
  private readonly metodosDePagoHomologados = computed(() =>
    this.listadoMetodosDePago.hasValue() ? (this.listadoMetodosDePago.value()?.data ?? []) : [],
  );
  private readonly unidadesDeMedidaHomologados = computed(() =>
    this.listadoUnidadDeMedida.hasValue() ? (this.listadoUnidadDeMedida.value()?.data ?? []) : [],
  );

  readonly opcionesMulticentros = computed<GmOpcionLista[]>(() =>
    this.multicentrosHomologados().map((sucursal) => ({
      valor: String(sucursal.idHomSucursal),
      etiqueta:
        [sucursal.descripcion]
          .map((valor) => valor?.trim())
          .filter(Boolean)
          .join(' · ') || `Sucursal ${sucursal.descripcion}`,
    })),
  );

  readonly opcionesTiposDeDocumento = computed<GmOpcionLista[]>(() =>
    this.tiposDeDocumentoHomologados().map((tipo) => ({
      valor: String(tipo.codigoSin),
      etiqueta: etiquetaDe(tipo.codigo, tipo.descripcion),
    })),
  );
  readonly opcionesProductos = computed<GmOpcionLista[]>(() =>
    this.productosHomologados().map((producto) => ({
      valor: String(producto.idHomologacionProducto),
      etiqueta: etiquetaDe(producto.codigo, producto.descripcion),
    })),
  );
  readonly opcionesUnidadesDeMedida = computed<GmOpcionLista[]>(() =>
    this.unidadesDeMedidaHomologados().map((unidad) => ({
      valor: String(unidad.idHomologacion),
      etiqueta: etiquetaDe(unidad.codigo, unidad.descripcion),
    })),
  );
  readonly opcionesMonedas = computed<GmOpcionLista[]>(() =>
    this.monedasHomologados().map((moneda) => ({
      valor: String(moneda.codigoSin),
      etiqueta: etiquetaDe(moneda.descripcion, undefined),
    })),
  );
  readonly opcionesMetodosPago = computed<GmOpcionLista[]>(() =>
    this.metodosDePagoHomologados().map((metodo) => ({
      valor: String(metodo.codigoSin),
      etiqueta: etiquetaDe(metodo.codigo, metodo.descripcion),
    })),
  );
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.loadListeners();
    this.loadData();
  }

  loadListeners() {
    this.formulario
      .get('codigoMoneda')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((nuevoTipoCambio) => {
        const moneda = this.monedasHomologados().find(
          (e) => e.idHomologacion === Number(nuevoTipoCambio),
        );
        const tipoCambio = moneda?.codigo;
        if (!tipoCambio) return;
        this.formulario.get('tipoCambio')?.setValue(tipoCambio);
      });
    this.formulario
      .get('tipoCasoEspecial')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((nuevoCasoEspecial) => {
        if (nuevoCasoEspecial != 'NINGUNO') {
          this.formulario.get('numeroDocumento')?.setValue(nuevoCasoEspecial);
          const idTipoDocumentoNit = this.tiposDeDocumentoHomologados().find(
            (e) => e.codigo === 'NIT',
          )?.idHomologacion;
          if (!idTipoDocumentoNit) return;
          this.formulario.get('codigoTipoDocumento')?.setValue(idTipoDocumentoNit.toString());
          if (nuevoCasoEspecial === '99002' || nuevoCasoEspecial === '99003') {
            const tipoOpcionEspecial = this.tiposCasosEspeciales.find(
              (e) => e.valor === nuevoCasoEspecial,
            )?.descripcion;
            if (!tipoOpcionEspecial) return;
            this.formulario.get('razonSocial')?.setValue(tipoOpcionEspecial);
          } else {
            this.formulario.get('razonSocial')?.setValue('');
          }
        } else {
          this.formulario.get('codigoTipoDocumento')?.setValue('');
          this.formulario.get('numeroDocumento')?.setValue('');
          this.formulario.get('razonSocial')?.setValue('');
        }
      });
    this.formulario
      .get('descuento')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((nuevoDescuento) => {
        if (nuevoDescuento) {
          const subtotal = Number(this.formulario.get('subTotal')?.getRawValue());
          this.formulario
            .get('montoTotal')
            ?.setValue(Number((subtotal - nuevoDescuento).toFixed(2)));
        } else {
          this.recalcularTotal();
        }
      });
  }

  loadData() {
    this.multicentrosService
      .listar(this.sistemaFacturador())
      .pipe(
        finalize(() => {
          this.isLoadingMulticentros.set(false);
        }),
        catchError(() => {
          this.toast.mostrar('No se pudieron cargar las homologaciones.');
          return of(null);
        }),
      )
      .subscribe((respuestas) => {
        if (!respuestas) return;
        const filas = respuestas.filter(
          (respuesta) => respuesta.idSistema === this.sistemaFacturador(),
        );
        this.multicentrosHomologados.set(filas);
      });
    this.isLoadingMulticentros.set(false);
  }

  onAddProducto(): void {
    const grupo = this.formularioProducto;
    grupo.markAllAsTouched();
    if (grupo.hasError('descuentoExcede')) {
      this.errorProducto.set('El descuento no puede ser mayor a cantidad × precio unitario.');
      return;
    }
    if (grupo.invalid) {
      this.errorProducto.set(null);
      return;
    }
    const valores = grupo.getRawValue();
    const producto = this.productosHomologados().find(
      (item) => String(item.idHomologacionProducto) === valores.codigoProducto,
    );
    const unidad = this.unidadesDeMedidaHomologados().find(
      (item) => String(item.idHomologacion) === valores.codigoUnidadMedida,
    );
    if (!producto || !unidad) return;
    this.productos.push(
      this.fb.control<ProductosTableModel>({
        idHomologacionProducto: producto.codigoProductoServicioSin,
        codigo: producto.codigo,
        descripcion: producto.descripcion,
        idUnidadMedida: unidad.codigoSin,
        unidadDeMedida: unidad.descripcion,
        cantidad: valores.cantidad,
        precioUnitario: valores.precioUnitario,
        descuento: valores.descuento || '0',
      }),
    );
    this.errorProducto.set(null);
    this.recalcularSubtotal();
    this.recalcularTotal();
    grupo.reset();
  }

  onEmitir(): void {
    if (this.guardando()) return;
    this.intentoEmitir.set(true);
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;

    const valores = this.formulario.getRawValue();
    const etiqueta = (opciones: GmOpcionLista[], valor: string) =>
      opciones.find((opcion) => opcion.valor === valor)?.etiqueta ?? '';
    const factura = {
      ...valores,
      sucursal: etiqueta(this.opcionesMulticentros(), valores.codigoSucursal),
      tipoDocumento: etiqueta(this.opcionesTiposDeDocumento(), valores.codigoTipoDocumento),
      moneda: etiqueta(this.opcionesMonedas(), valores.codigoMoneda),
      metodoPago: etiqueta(this.opcionesMetodosPago(), valores.codigoMetodoPago),
    };
    console.log('Factura de impuestos a emitir:', factura);
    //todo enviar la factura al backend cuando exista el servicio de emisión
    const multicentro: HomologacionSucursalApiResponse | undefined =
      this.multicentrosHomologados().find(
        (e) => e.idHomSucursal === Number(factura.codigoSucursal),
      );
    console.log(multicentro);
    if (!multicentro) return;
    const mediosContacto: MediosContactoModel[] = [];
    if (factura.numeroCelular) {
      mediosContacto.push({
        tipoContacto: 'CELULAR',
        valor: factura.numeroCelular,
      });
    }
    if (factura.correoElectronico) {
      mediosContacto.push({
        tipoContacto: 'EMAIL',
        valor: factura.correoElectronico,
      });
    }
    const detalles: DetallesModel[] = this.productos.getRawValue().map((e) => {
      return {
        cantidad: Number(e.cantidad),
        codigoProducto: e.codigo,
        descripcion: e.descripcion,
        montoDescuento: Number(e.descuento),
        precioNetoUnitario: Number(e.precioUnitario),
        subTotal: Number((Number(e.cantidad) * Number(e.precioUnitario)).toFixed(2)),
        codigoUnidadMedida: e.idUnidadMedida.toString(),
        numeroImei: null,
        numeroSerie: null,
        nroItem: null,
        datosAdicionales: [],
      };
    });
    const informacionFactura: FacturacionModelRequest = {
      puntoVenta: multicentro.codigoPuntoVenta.toString(),
      sucursal: multicentro.codigoMulticentro,
      documentos: [
        {
          cabecera: {
            codigoCliente: factura.codigoCliente,
            tipoDocumentoIdentidad: factura.codigoTipoDocumento,
            nombreRazonSocial: factura.razonSocial,
            numeroDocumento: factura.numeroDocumento,
            complemento: factura.complemento === '' ? '0' : factura.complemento,
            metodoPago: factura.codigoMetodoPago,
            moneda: factura.codigoMoneda,
            periodoFacturado: factura.periodo,
            montoTotalMoneda: Number((Number(factura.montoTotal) * 1.13).toFixed(2)),
            numeroTarjeta: factura.numeroTarjeta ? Number(factura.numeroTarjeta) : null,
            tipoCambio: Number(factura.tipoCambio),
            codigoExcepcion: Number(factura.tipoNitInvalido),
            montoTotalConciliado: 0,
            creditoFiscalIva: 0,
            debitoFiscalIva: 0,
            operador: 'ENTEL',
            direccionCliente: null,
            subTotalNeto: Number(factura.subTotal),
            totalPrecioNeto: Number(factura.montoTotal),
            iva: Number((Number(factura.montoTotal) * 0.13).toFixed(2)),
            montoaPagar: Number((Number(factura.montoTotal) * 1.13).toFixed(2)),
          },
          detalles: detalles,
          mediosContacto: mediosContacto,
          datosAdicionales: [],
        },
      ],
    };
    this.isSubmitting.set(true);
    console.log(JSON.stringify(informacionFactura));
    this.facturasService
      .emitir(informacionFactura)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
        }),
      )
      .subscribe({
        next: (res) => {
          console.log(res);
          if (!res.exito) {
            this.toast.mostrar(res.mensaje ?? 'Error al emitir la factura');
            return;
          }
          this.mostrarAlertaExito.set(true);
          this.toast.mostrar(res.mensaje ?? 'Factura registrada con éxito');
          return;
        },
        error: (err) => {
          this.toast.mostrar('Error al emitir la factura');
        },
      });
  }

  recalcularSubtotal() {
    const subtotal = this.productos.getRawValue().reduce((total, e) => {
      const linea = Number(e.cantidad) * Number(e.precioUnitario) - Number(e.descuento);
      return total + Number(linea.toFixed(2));
    }, 0);
    this.formulario.get('subTotal')?.setValue(subtotal.toFixed(2));
  }

  recalcularTotal() {
    const descuento = this.formulario.get('descuento')?.value || 0;
    const total =
      this.productos.getRawValue().reduce((total, e) => {
        const linea = Number(e.cantidad) * Number(e.precioUnitario) - Number(e.descuento);
        return total + Number(linea.toFixed(2));
      }, 0) - descuento;
    this.formulario.get('montoTotal')?.setValue(Number(total.toFixed(2)));
  }

  onRemoveProducto(producto: ProductosTableModel): void {
    const indice = this.productos
      .getRawValue()
      .findIndex((fila) => fila.codigo === producto.codigo);
    if (indice >= 0) this.productos.removeAt(indice);
  }

  onCloseModal() {
    this.mostrarAlertaExito.set(false);
    this.intentoEmitir.set(false);
    this.errorProducto.set(null);
    this.productos.clear();
    this.formulario.reset();
    this.formulario.markAsPristine();
    this.formulario.markAsUntouched();
    this.formularioProducto.reset();
  }
}

function etiquetaDe(codigo: string | undefined, descripcion: string | undefined): string {
  return (
    [codigo, descripcion]
      .map((valor) => valor?.trim())
      .filter(Boolean)
      .join(' · ') || `${descripcion}`
  );
}
