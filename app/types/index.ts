// Tipos principales para el sistema de servicios aeroportuarios

// ===== TIPOS BASE =====
export interface BaseEntity {
  id: number
  created_at: string
  updated_at: string
  estatus: 'activo' | 'inactivo'
}

// ===== AUTENTICACIÓN =====
export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  portales?: Portal[]
}

export interface Portal {
  id: number
  descripcion: string
  codigo: string
  activo: boolean
}

export interface AuthResponse {
  authenticated: boolean
  requires_2fa?: boolean
  usuario?: User
  portales?: Portal[]
  token?: string
  message?: string
  error?: string
}

export interface LoginCredentials {
  username: string
  password: string
}

// ===== AEROLÍNEAS =====
export interface Aerolinea extends BaseEntity {
  nombre: string
  codigo_iata: string
  codigo_icao: string
  pais: string
}

// ===== AERONAVES =====
export interface Aeronave extends BaseEntity {
  nombre: string
  modelo: string
  fabricante: string
  capacidad_pasajeros: number
  capacidad_carga: number
  aerolinea_id: number
  aerolinea?: Aerolinea
}

// ===== AEROPUERTOS =====
export interface Aeropuerto extends BaseEntity {
  codigo_icao: string
  codigo_iata: string
  nombre: string
  ciudad: string
  pais: string
  activo: boolean
}

export interface AeropuertoGafsacomm extends BaseEntity {
  descripcion: string
  codigo: string
  activo: boolean
}

// ===== VUELOS =====
export interface Vuelo extends BaseEntity {
  numero_vuelo: string
  origen: string
  destino: string
  fecha_salida: string
  fecha_llegada: string
  aerolinea_id: number
  aeronave_id: number
  aeropuerto_id: number
  estatus_facturacion: 'Pendiente' | 'Facturado' | 'Error'
  aerolinea?: Aerolinea
  aeronave?: Aeronave
}

// ===== MATRÍCULAS =====
export interface Matricula extends BaseEntity {
  matricula: string
  descripcion: string
  aerolinea_id: number
  aerolinea?: Aerolinea
}

// ===== TARIFAS =====
export interface TarifaServicio extends BaseEntity {
  servicio: string
  descripcion: string
  tarifa_nacional: number
  tarifa_internacional: number
  moneda: string
  unidad_cobro: string
  categoria: string
}

export interface TarifaAviacionGeneral extends BaseEntity {
  concepto: string
  descripcion: string
  tarifa: number
  moneda: string
  unidad_cobro: string
  aeropuerto_gafsacomm_id: number
  aeropuerto_gafsacomm?: AeropuertoGafsacomm
}

// ===== FACTURACIÓN =====
export interface FacturaVuelo {
  vuelo_id: number
  conceptos: ConceptoFacturacion[]
  total: number
  moneda: string
}

export interface ConceptoFacturacion {
  concepto: string
  cantidad: number
  precio_unitario: number
  importe: number
  moneda: string
}

// ===== BÓVEDA FISCAL =====
export interface DocumentoCFDI {
  uuid: string
  fecha: string
  emisor: {
    rfc: string
    nombre: string
    regimen_fiscal: string
  }
  receptor: {
    rfc: string
    nombre: string
    uso_cfdi: string
  }
  serie: string
  folio: string
  tipo_comprobante: 'I' | 'E' | 'T' | 'N' | 'P'
  total: number
  subtotal: number
  moneda: string
  estatus: 'Activo' | 'Cancelado'
}

// ===== CALCULADORA =====
export interface EscenarioCalculadora {
  aeropuerto: string
  tipo_aeronave: string
  servicios_seleccionados: string[]
  total_calculado: number
  moneda: string
  desglose: ConceptoCalculadora[]
}

export interface ConceptoCalculadora {
  servicio: string
  cantidad: number
  tarifa: number
  subtotal: number
}

// ===== SERVICIOS MAESTROS =====
export interface UnidadCobro {
  id: number
  nombre: string
  descripcion: string
  activo: boolean
}

export interface Categoria {
  id: number
  nombre: string
  descripcion: string
  activo: boolean
}

export interface TipoCambio {
  id: number
  moneda_origen: string
  moneda_destino: string
  tipo_cambio: number
  fecha: string
  activo: boolean
}

// ===== PAGINACIÓN =====
export interface PaginationParams {
  page?: number
  limit?: number
  offset?: number
  search?: string
  sort_by?: string
  estatus?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  limit: number
  offset: number
  has_next: boolean
  has_prev: boolean
  current_page?: number
  total_pages?: number
}

// ===== FORMULARIOS =====
export interface FormField {
  name: string
  label: string
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'date' | 'checkbox'
  required?: boolean
  placeholder?: string
  options?: Array<{ value: any; label: string }>
  validation?: any
  maxlength?: number
  min?: number
  max?: number
  step?: number
}

// ===== NOTIFICACIONES =====
export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  duration?: number
  actions?: Array<{
    label: string
    action: () => void
    style?: 'primary' | 'secondary'
  }>
}

// ===== CONFIGURACIÓN DE TABLAS =====
export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  type?: 'text' | 'number' | 'date' | 'currency' | 'status' | 'actions'
  width?: string
}

export interface TableConfig {
  entityName: string
  singularEntityName: string
  primaryField?: string
  exportEndpoints?: {
    PDF?: string
    EXCEL?: string
  }
  hasActions?: boolean
  showExportButtons?: boolean
  showStatusFilter?: boolean
  needsAirportFilter?: boolean
  customColumns?: TableColumn[]
}