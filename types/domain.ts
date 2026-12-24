export type User = {
  id: number | string;
  name: string;
  username: string;
  email?: string;
  phone?: string | null;
  isClient: boolean;
  active?: boolean;
  createdAt?: string;
  Client?: { id: number | string; name: string } | null;
};

export type Client = {
  id: number | string;
  name: string;
  username: string;
  contactName?: string | null;
  contactEmail?: string | null;
  contactEmail2?: string | null;
  phone?: string | null;
  /** Send shipment notification emails to this client. Defaults to true. */
  notificationsEnabled?: boolean;
  active: boolean;
};

export type LoginResponse = {
  access_token: string;
  user: User | null;
};

export type ContactCategory = "BOOKING" | "TRACKING";

/** Audit stamp returned by the contacts listing. */
export type ContactAuditUser = {
  id: number | string;
  name?: string | null;
  username?: string | null;
};

/** A client's key for the read-only public API (`/api/v1`). The secret is never returned after creation. */
export type ClientApiKey = {
  id: number | string;
  clientId: number | string;
  name: string;
  /** Non-secret part of the key (`acm_<prefix>_…`), to tell keys apart. */
  prefix: string;
  lastUsedAt?: string | null;
  expiresAt?: string | null;
  revokedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type ClientContact = {
  id: number | string;
  clientId?: number | string;
  name: string;
  email: string;
  category: ContactCategory;
  /** Only for TRACKING contacts. Empty / null = subscribed to all events. */
  subscribedEvents?: NotificationEventType[] | null;
  active: boolean;
  createdBy?: ContactAuditUser | null;
  updatedBy?: ContactAuditUser | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type Commodity = {
  id: number | string;
  name: string;
  description?: string | null;
  active: boolean;
};

export type Country = {
  id: number | string;
  name: string;
  isoCode: string;
  description?: string | null;
  active: boolean;
};

export type TypeContainer = {
  id: number | string;
  name: string;
  description?: string | null;
  active: boolean;
};

export type ShippingCompany = {
  id: number | string;
  name: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  contactPerson?: string | null;
  address?: string | null;
  description?: string | null;
  active: boolean;
  /**
   * Si la naviera se integra con ShipsGo (tracking). Distinto de `active`, que
   * es el alta/baja de la naviera. El backend lo asume `true` si no se envía.
   */
  shipsgoIntegration: boolean;
  /**
   * SCAC del carrier de ShipsGo asociado (`MSCU`, `SG_TFEG`). Sin él, las
   * reservas de una naviera integrada no se registran en ShipsGo y quedan como
   * `NAVIERA_SIN_SCAC`.
   */
  scacCode?: string | null;
};

export type Port = {
  id: number | string;
  name: string;
  countryId: number | string | null;
  country?: { id: number | string; name: string; isoCode?: string | null } | null;
  description?: string | null;
  isOrigin: boolean;
  isDestination: boolean;
  active: boolean;
};

export type FacilityType = "TERMINAL" | "DEPOT";

export type Facility = {
  id: number | string;
  name: string;
  type: FacilityType;
  city?: string | null;
  region?: string | null;
  active: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type ItineraryStatus = "CO" | "PE";

/**
 * Loose shape for joined-row associations returned by the API
 * (e.g. Itinerary.portDeparture may be a string OR a joined Port row).
 */
export type NamedAssoc = {
  id?: number | string;
  name?: string | null;
  isoCode?: string | null;
};

export type Itinerary = {
  id: number | string;
  active: boolean;
  weekNo: number;
  week?: string | null;
  carrier?: string | null;
  shippingCompanyId?: number | string | null;
  /** Naviera anidada por el backend en `GET /itineraries`. */
  shippingCompany?: (NamedAssoc & { shipsgoIntegration?: boolean }) | null;
  containerShip?: string | null;
  tripNo?: string | null;
  portOriginId?: number | string | null;
  portDeparture?: string | NamedAssoc | null;
  portDestinationId?: number | string | null;
  portDestination?: string | NamedAssoc | null;
  /**
   * Nombre del puerto de destino tal como lo serializa el backend cuando NO
   * eager-loadea la asociación `portDestination` (caso de `GET /bookings*`).
   * Leerlo siempre vía `itineraryPortDestination()`.
   */
  portDestinationName?: string | null;
  countryDestination?: string | NamedAssoc | null;
  etd?: string | null;
  eta?: string | null;
  transitTime?: number | null;
  stacking?: string | null;
  documentClosure?: string | null;
  status?: ItineraryStatus | null;
};

export type BookingStatus = "Pendiente" | "Confirmado" | "Cancelado";

export type ShipmentTrackingStatus =
  | "NEW"
  | "INPROGRESS"
  | "BOOKED"
  | "LOADED"
  | "SAILING"
  | "ARRIVED"
  | "DISCHARGED"
  | "UNTRACKED";

/**
 * Estado ShipsGo derivado que expone la reserva. Además de los estados reales
 * de ShipsGo puede traer `NAVIERA_NO_INTEGRADA` (la naviera del itinerario
 * tiene `shipsgoIntegration = false` y todavía no hay seguimiento manual),
 * `NAVIERA_SIN_SCAC` (se integra, pero le falta el SCAC para registrarla) o
 * `null` (la naviera sí se integra, pero todavía no hay tracking). Con
 * seguimiento manual trae el estado de ese tracking (BOOKED, SAILING…).
 */
export type BookingShipsgoStatus =
  | ShipmentTrackingStatus
  | "NAVIERA_NO_INTEGRADA"
  | "NAVIERA_SIN_SCAC";

/**
 * Origen del tracking. `MANUAL` = lo carga un operador a mano (naviera sin
 * integración ShipsGo); su `shipsgoId` es `MANUAL-<bookingId>` y no se muestra.
 */
export type TrackingSource = "SHIPSGO" | "MANUAL";

export type ShipmentTracking = {
  id: number;
  bookingId: number | null;
  shipsgoId: string;
  trackingSource: TrackingSource;
  reference: string | null;
  bookingNumber: string | null;
  carrierScac: string | null;
  containerNumber: string | null;
  containerCount: number | null;
  status: ShipmentTrackingStatus;
  portOfLoading: string | null;
  polCode: string | null;
  portOfDischarge: string | null;
  podCode: string | null;
  etd: string | null;
  eta: string | null;
  dateOfLoadingInitial: string | null;
  dateOfDischargeInitial: string | null;
  transitTime: number | null;
  transitPercentage: number | null;
  co2Emission: number | null;
  mapToken: string | null;
  currentVessel: string | null;
  currentVesselImo: number | null;
  currentVoyage: string | null;
  /** Vessel leaving the POL — stays put after a transshipment, unlike currentVessel. */
  departureVessel: string | null;
  departureVesselImo: number | null;
  departureVoyage: string | null;
  checkedAt: string | null;
  discardedAt: string | null;
  lastPayload?: Record<string, unknown> | null;
  lastSyncedAt: string | null;
};

export type ShipsgoCountry = {
  code: string;
  name: string;
};

export type ShipsgoLocation = {
  code: string;
  name: string;
  timezone?: string;
  country?: ShipsgoCountry;
};

export type ShipsgoVessel = {
  imo: number | null;
  name: string;
};

export type ShipsgoMovementEvent =
  | "EMSH"
  | "GTIN"
  | "LOAD"
  | "DEPA"
  | "ARRV"
  | "DISC"
  | "GTOT"
  | "EMRT";

export type ShipsgoMovementStatus = "EST" | "ACT";

export type ShipsgoMovement = {
  event: ShipsgoMovementEvent;
  status: ShipsgoMovementStatus;
  location: ShipsgoLocation;
  vessel: ShipsgoVessel | null;
  voyage: string | null;
  timestamp: string;
  /** Sólo en movimientos manuales: identifica el movimiento para editarlo o eliminarlo. */
  id?: string;
  enteredById?: number | null;
  enteredAt?: string | null;
  updatedById?: number | null;
  updatedAt?: string | null;
};

export type ShipsgoContainerStatus =
  | "EMPTY_SHIPPER"
  | "GATE_IN"
  | "LOADED"
  | "SAILING"
  | "ARRIVED"
  | "DISCHARGED"
  | "GATE_OUT"
  | "EMPTY_RETURN"
  | "UNKNOWN";

export type ShipsgoContainer = {
  number: string;
  status: ShipsgoContainerStatus;
  size: number | null;
  type: string | null;
  movements: ShipsgoMovement[];
};

export type ShipsgoFollower = {
  id: number;
  email: string;
};

export type ShipmentDetailResponse = {
  tracking: ShipmentTracking;
  containers: ShipsgoContainer[];
  followers: ShipsgoFollower[];
};

/** Puerto de un tracking manual. `code` = UN/LOCODE (p.ej. `CLSAI`). */
export type ManualPort = { code: string; name: string };

export type ManualContainerInput = {
  number: string;
  size?: number | null;
  type?: string | null;
};

export type CreateManualTrackingPayload = {
  bookingId: number;
  portOfLoading: ManualPort;
  portOfDischarge: ManualPort;
  /** Zarpe PLANIFICADO (queda como `dateOfLoadingInitial`). */
  etd?: string;
  /** Arribo PLANIFICADO (`dateOfDischargeInitial`; base del KPI de atraso). */
  eta?: string;
  containers?: ManualContainerInput[];
};

/** `containers` agrega contenedores; no reemplaza la lista. */
export type UpdateManualTrackingPayload = Partial<
  Omit<CreateManualTrackingPayload, "bookingId">
>;

export type ManualContainerUpdatePayload = Partial<ManualContainerInput>;

export type ManualMovementPayload = {
  event: ShipsgoMovementEvent;
  status?: ShipsgoMovementStatus;
  /** ISO 8601. */
  timestamp: string;
  location: { code?: string; name: string };
  vessel?: { name: string; imo?: number | null };
  voyage?: string;
  /** Omitido = el backend copia el movimiento a TODOS los contenedores. */
  containerNumbers?: string[];
};

export type ManualMovementUpdatePayload = Partial<
  Omit<ManualMovementPayload, "containerNumbers">
>;

export type SyncResult = {
  fetched: number;
  created: number;
  updated: number;
};

export type TrackingCarrier = {
  scac?: string;
  code?: string;
  name: string;
  /** ACTIVE = ShipsGo lo puede rastrear; PASSIVE = no. */
  status?: "ACTIVE" | "PASSIVE";
} & Record<string, unknown>;

export type AlertLevel = "CRITICAL" | "DELAYED" | "NORMAL";

export type DashboardKpisResponse = {
  /** Shipments that have sailed and have not yet arrived (status = SAILING). */
  transit: number;
  /** Containers delivered to the consignee at destination (container status = GATE_OUT). */
  deliveryToCnee: number;
  /** Containers returned to the empty depot at destination (container status = EMPTY_RETURN). */
  emptyReturn: number;
  /** Shipments where current ETA has slipped past the initial planned discharge date (eta > dateOfDischargeInitial). */
  delay: number;
};

export type ActiveRowLastStatus = {
  code: string;
  checkedAt: string | null;
  alertLevel: AlertLevel;
};

export type ActiveRowEtaVsPlan = {
  eta: string | null;
  dateOfDischargeInitial: string | null;
  transitPercentage: number | null;
  deltaDays: number | null;
};

export type ActiveShipmentRow = {
  trackingId: number;
  trackingSource: TrackingSource;
  opNumber: string | null;
  shippingLine: string | null;
  client: string | null;
  bookingNumber: string | null;
  numberOfContainers: number | null;
  origin: string | null;
  destination: string | null;
  /** Departure vessel (leaves the POL); falls back to the current one. */
  vessel: string | null;
  vesselImo: number | null;
  voyage: string | null;
  /** Latest movement's vessel — differs from `vessel` after a transshipment. */
  currentVessel: string | null;
  currentVoyage: string | null;
  lastStatus: ActiveRowLastStatus;
  lastTransshipmentPort: string | null;
  nextPort: string | null;
  currentContainerLocation: string | null;
  etaVsPlan: ActiveRowEtaVsPlan;
  dischargeDate: string | null;
  freeDaysRemaining: number | null;
  alertLevel: AlertLevel;
};

export type ActiveShipmentsListResponse = {
  rows: ActiveShipmentRow[];
  total: number;
  page: { skip: number; take: number };
};

/**
 * Los 7 hitos de ciclo de vida de una reserva. Mapean 1:1 contra los
 * movimientos de ShipsGo y son los únicos valores que aceptan
 * `/notification-rules` y `POST /notifications/trigger/:bookingId`.
 */
export type BookingNotificationEventType =
  | "GATE_OUT"
  | "GATE_IN"
  | "DEPARTURE"
  | "TRANSSHIPMENT"
  | "ARRIVAL"
  | "POD_GATE_OUT"
  | "EMPTY_RETURN";

/**
 * Enum completo del backend. `WEEKLY_SUMMARY` NO es un hito de contenedor: es
 * un resumen por cliente que se programa en `/admin/notifications/weekly-summary`.
 * Vale en plantillas, contactos y log; los endpoints por reserva lo rechazan
 * con 400.
 */
export type NotificationEventType =
  | BookingNotificationEventType
  | "WEEKLY_SUMMARY";

export type NotificationTriggerType =
  | "BEFORE_REFERENCE"
  | "AFTER_REFERENCE"
  | "AT_TIME_OF_DAY"
  | "ON_EVENT"
  | "PERIODIC";

export type NotificationReferenceField =
  | "CUTOFF"
  | "LATE_ARRIVAL"
  | "ETD"
  | "ETA"
  | "DEPARTURE_ACTUAL";

export type NotificationLogStatus = "SENT" | "FAILED" | "SKIPPED";

/** Resumen de regla que viaja embebido en `NotificationTemplate.rules`. */
export type NotificationTemplateRule = {
  id: number;
  name: string;
  clientId: number | null;
  triggerType: NotificationTriggerType;
  referenceField: NotificationReferenceField | null;
  offsetHours: number | null;
  atTimeOfDay: string | null;
  recurrenceHours: number | null;
  isActive: boolean;
};

/** Resumen de plantilla que viaja embebido en `NotificationRule.template`. */
export type NotificationRuleTemplate = {
  id: number;
  eventType: NotificationEventType;
  clientId: number | null;
  subject: string;
  isActive: boolean;
};

/**
 * Tipo de embarque para el que se escribió la plantilla. `BOOKING` =
 * exportaciones (reservas); `IMPORTACION` = embarques de importación de Odoo,
 * siempre globales y nunca resumen semanal.
 */
export type NotificationTemplateScope = "BOOKING" | "IMPORTACION";

export type NotificationTemplate = {
  id: number;
  eventType: NotificationEventType;
  /** Ausente sólo en un backend sin la migración 2026-11-17 (= BOOKING). */
  scope?: NotificationTemplateScope;
  clientId: number | null;
  subject: string;
  bodyHtml: string;
  bodyText: string | null;
  isActive: boolean;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  /** Reglas que apuntan explícitamente a esta plantilla. Vacío = solo se usa como default del evento. */
  rules?: NotificationTemplateRule[];
};

export type NotificationRule = {
  id: number;
  /** Sólo hitos por reserva: el backend rechaza `WEEKLY_SUMMARY` con 400. */
  eventType: BookingNotificationEventType;
  clientId: number | null;
  name: string;
  /** `null` = usa la plantilla por defecto del evento (resuelta por evento + cliente). */
  templateId: number | null;
  triggerType: NotificationTriggerType;
  referenceField: NotificationReferenceField | null;
  offsetHours: number | null;
  atTimeOfDay: string | null;
  recurrenceHours: number | null;
  maxRecurrences: number | null;
  conditionJson: Record<string, unknown> | null;
  isActive: boolean;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  /** Plantilla asociada, o `null` si la regla usa la default del evento. */
  template?: NotificationRuleTemplate | null;
};

export type FreeDaysConfig = {
  id: number;
  clientId: number | null;
  bookingId: number | null;
  demurrageAlertHours: number | null;
  detentionAlertHours: number | null;
  reeferAlertHours: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NotificationLog = {
  id: number;
  shipmentTrackingId: number | null;
  bookingId: number | null;
  eventType: NotificationEventType;
  templateId: number | null;
  ruleId: number | null;
  recipientEmail: string;
  ccEmails: string | null;
  subject: string;
  bodyPreview: string | null;
  status: NotificationLogStatus;
  errorMessage: string | null;
  dedupeKey: string | null;
  sentAt: string | null;
  createdAt: string;
  /** Usuario que disparó un envío manual; null en los del sistema. */
  triggeredById?: number | null;
  triggeredBy?: ContactAuditUser | null;
};

// --- Resumen semanal por cliente ---

/** Plantilla embebida en una programación de resumen semanal. */
export type WeeklySummaryScheduleTemplate = {
  id: number;
  eventType: NotificationEventType;
  clientId: number | null;
  subject: string;
  isActive: boolean;
};

/**
 * Programación del resumen semanal. Hay a lo más **una por cliente**
 * (UNIQUE en `clientId`; crear una segunda devuelve 409).
 *
 * Ojo con los dos tipos de tiempo que conviven acá:
 * - `timeOfDay` es hora de pared (`"09:00"`) en `timezone`. Nunca se convierte.
 * - `nextSlotAt` / `lastSentAt` / `lastSlotAt` son instantes UTC y se formatean
 *   en `timezone`, no en la zona del navegador (ver `formatDateTimeInZone`).
 */
export type WeeklySummarySchedule = {
  id: number;
  clientId: number;
  client?: { id: number; name: string } | null;
  /** 0 = domingo … 6 = sábado (convención `Date#getUTCDay()`, NO ISO-8601). */
  dayOfWeek: number;
  /** `"HH:mm"`, hora local de `timezone`. */
  timeOfDay: string;
  /** Zona IANA, p. ej. `America/Santiago`. */
  timezone: string;
  isActive: boolean;
  /** `false` = si el cliente no tiene embarques en curso, no se envía nada. */
  sendWhenEmpty: boolean;
  /** `null` = usa la plantilla global de `WEEKLY_SUMMARY`. */
  templateId: number | null;
  template?: WeeklySummaryScheduleTemplate | null;
  /** Lista separada por `,` o `;`. Si viene, **reemplaza** a los contactos. */
  recipientEmails: string | null;
  /** Instante UTC del último envío, o `null` si nunca se envió. */
  lastSentAt: string | null;
  /** Instante UTC del último slot evaluado. */
  lastSlotAt: string | null;
  /** `SENT`, `SKIPPED: sin embarques en curso`, `FAILED: …` */
  lastResult: string | null;
  /** Derivado por el backend, no persiste. Instante UTC. */
  nextSlotAt: string | null;
  createdBy?: ContactAuditUser | null;
  updatedBy?: ContactAuditUser | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

/** Resultado de un envío / evaluación. `WOULD_SEND` sólo aparece en dry run. */
export type WeeklySummaryStatus =
  | "SENT"
  | "SKIPPED"
  | "FAILED"
  | "WOULD_SEND";

/** `GET /weekly-summary/preview/:clientId` — no envía ni escribe nada. */
export type WeeklySummaryPreview = {
  clientId: number;
  clientName: string;
  shipmentCount: number;
  containerCount: number;
  /** `true` = el correo muestra sólo los primeros N de `shipmentCount`. */
  truncated: boolean;
  templateId: number | null;
  subject: string;
  /** Documento HTML completo (con `<!DOCTYPE>` y `<style>`): va en un iframe. */
  html: string;
  recipients: { to: string[]; cc: string[] };
  schedule: {
    id: number;
    dayOfWeek: number;
    timeOfDay: string;
    timezone: string;
    isActive: boolean;
    lastSlotAt: string | null;
    nextSlotAt: string | null;
  } | null;
};

/** `POST /weekly-summary/send/:clientId` — override del operador, siempre reenvía. */
export type WeeklySummarySendResult = {
  clientId?: number;
  status: WeeklySummaryStatus;
  reason?: string | null;
  subject?: string | null;
  recipientEmail?: string | null;
  shipments?: number | null;
  notificationLogId?: number | null;
};

export type WeeklySummaryTickDetail = {
  scheduleId?: number;
  clientId?: number;
  clientName?: string | null;
  status: WeeklySummaryStatus;
  reason?: string | null;
  shipments?: number | null;
  subject?: string | null;
};

/** `POST /weekly-summary/run-tick` — diagnóstico. Con `dryRun` no escribe. */
export type WeeklySummaryTickResult = {
  dryRun?: boolean;
  schedules: number;
  due: number;
  notDue: number;
  stale: number;
  sent: number;
  skipped: number;
  failed: number;
  details: WeeklySummaryTickDetail[];
};

/**
 * Estado de aviso de un hito de tracking. `PENDING` lo reintenta el propio
 * sistema (no hay acción del usuario); `SUPPRESSED_BACKLOG` y `SKIPPED` no
 * generaron correo.
 */
export type MilestoneNotifyState =
  | "SENT"
  | "PENDING"
  | "SUPPRESSED_BACKLOG"
  | "SKIPPED";

/**
 * Hito informado por ShipsGo para una reserva
 * (`GET /shipments-tracking/by-booking/:bookingId/milestones`). El backend
 * devuelve la lista ya ordenada, del hito más antiguo al más reciente.
 */
export type BookingMilestone = {
  id?: number;
  eventType: BookingNotificationEventType;
  occurredAt: string;
  locationName: string | null;
  containerNumber: string | null;
  /** > 1 en transbordos sucesivos: "Transbordo 2", "Transbordo 3", … */
  sequence: number;
  notifyState: MilestoneNotifyState;
  notifiedAt: string | null;
  notifyNote: string | null;
};

export type PaginatedResponse<T> = {
  rows: T[];
  total: number;
  page: { skip: number; take: number };
};

/** Un día del stacking diario, con su propio rango horario. */
export type StackingDaySchedule = {
  day: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
};

export type Booking = {
  id: number | string;
  status: BookingStatus;
  statusNotes?: string | null;
  Client?: { id: number | string; name: string } | null;
  Itinerary?: Itinerary | null;
  itineraryId?: number | string | null;
  itinerary_id?: number | string | null;
  client_id?: number | string | null;
  commodityId?: number | string | null;
  specie?: string | null;
  typeContainerId?: number | string | null;
  typeContainer?: string | null;
  typeContainerEntity?: string | null;
  typeFreight?: string | null;
  qtyContainers?: number | null;
  temperature?: number | null;
  ventilation?: string | null;
  bl?: string | null;
  isATM?: boolean;
  isAtm?: boolean;
  isColdTreatment?: boolean;
  vgm?: string | null;
  humidity?: number | null;
  description?: string | null;
  booking?: string | null;
  blNo?: string | null;
  depot?: string | { id: number | string; name: string } | null;
  depotId?: number | string | null;
  terminal?: { id: number | string; name: string } | null;
  terminalId?: number | string | null;
  stackingMode?: "CONTINUOUS" | "DAILY" | null;
  stackingStart?: string | null;
  stackingEnd?: string | null;
  stackingSchedule?: StackingDaySchedule[] | null;
  cutOff?: string | null;
  lateArrival?: string | null;
  demurrageDays?: number | null;
  detentionDays?: number | null;
  reeferPlugInDays?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  /** Fecha/hora en que se confirmó la reserva. */
  confirmedAt?: string | null;
  /** Fecha/hora de la última actualización de la confirmación (update-confirmation). */
  confirmationUpdatedAt?: string | null;
  /** Fecha/hora en que se canceló la reserva. */
  cancelledAt?: string | null;
  /** Id del registro `x_embarques` en Odoo (null si aún no se sincronizó). */
  odooEmbarqueId?: number | null;
  /**
   * Último estado del tracking asociado (ShipsGo o manual). `null` = la naviera
   * se integra pero todavía no hay tracking; `NAVIERA_NO_INTEGRADA` = la
   * naviera no se integra y aún no hay seguimiento manual; `NAVIERA_SIN_SCAC` =
   * no se puede registrar hasta asignar el SCAC a la naviera.
   */
  shipsgoStatus?: BookingShipsgoStatus | null;
  /**
   * Origen del tracking de la reserva, si el backend lo expone. Con tracking
   * manual `shipsgoStatus` trae el estado real (BOOKED, SAILING…), así que es
   * la única forma de distinguirlo de uno de ShipsGo desde la lista.
   */
  trackingSource?: TrackingSource | null;
  /**
   * Evento de la última notificación enviada (null si nunca se envió una).
   * Nunca puede ser `WEEKLY_SUMMARY`: esas filas del log van con `bookingId`
   * nulo, así que un resumen no aparece como última notificación de la reserva.
   */
  lastNotificationEvent?: BookingNotificationEventType | null;
  /** Fecha/hora en que se envió esa última notificación. */
  lastNotificationSentAt?: string | null;
};

// ─── Embarques de importación (Odoo) ─────────────────────────────────────────
// Espejo de solo lectura de los embarques de importación de Odoo
// (`odoo_embarque_importacion`) con los contactos del consignatario
// (`odoo_consignee_contact`). Los campos sin valor llegan como `null`. Los
// campos de selección traen clave + etiqueta: siempre se muestra `*Label`.

export type OdooContactTag = { id: number; name: string };

export type OdooConsigneeContact = {
  id: number;
  odooId: number;
  consigneeOdooId: number | null;
  consigneeName: string | null;
  /** true = registro del propio consignatario (suele traer el único email). */
  isConsignee: boolean;
  name: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  jobTitle: string | null;
  type: string | null;
  typeLabel: string | null;
  tags: OdooContactTag[];
  /** false = archivado en Odoo. */
  active: boolean;
  odooUpdatedAt: string | null;
  syncedAt: string | null;
};

/**
 * Persona de la lista de tracking del cliente en Odoo (`x.tracking.contact`,
 * pestaña Importaciones del cliente). Puede ser un contacto del cliente o un
 * tercero (agente de aduana, …) que no es hijo del consignatario.
 */
export type OdooTrackingContact = {
  id: number;
  odooId: number;
  customerOdooId: number;
  customerName: string | null;
  partnerOdooId: number;
  name: string | null;
  email: string | null;
  jobTitle: string | null;
  /** true = no pertenece a la empresa del cliente. */
  isThirdParty: boolean;
  note: string | null;
  /** false = archivado en Odoo (no recibe). */
  active: boolean;
  odooUpdatedAt: string | null;
  syncedAt: string | null;
};

export type ImportShipment = {
  id: number;
  odooId: number;
  /** Operación. */
  name: string | null;
  hbl: string | null;
  /** Booking de la naviera (en Odoo suele venir vacío). */
  booking: string | null;
  /** Id del seguimiento ShipsGo asociado; `null` si no está integrada. */
  shipmentTrackingId: number | null;
  /** Status ShipsGo de ese seguimiento (mismos valores que `ShipmentTracking.status`). */
  shipsgoStatus: BookingShipsgoStatus | null;
  carrierOdooId: number | null;
  carrierName: string | null;
  consigneeOdooId: number | null;
  consigneeName: string | null;
  companyOdooId: number | null;
  companyName: string | null;
  portOrigin: string | null;
  portDestination: string | null;
  etd: string | null;
  eta: string | null;
  blIssuePlace: string | null;
  blIssuePlaceLabel: string | null;
  /** Estado de Operación. */
  subState: string | null;
  subStateLabel: string | null;
  shipmentType: string | null;
  shipmentTypeLabel: string | null;
  serviceType: string | null;
  serviceTypeLabel: string | null;
  containerType: string | null;
  containerTypeLabel: string | null;
  accountingMonth: string | null;
  accountingMonthLabel: string | null;
  alertMessage: string | null;
  responsibleOdooId: number | null;
  responsibleName: string | null;
  salesExecutiveOdooId: number | null;
  salesExecutiveName: string | null;
  salesExecutiveText: string | null;
  /** YYYY-MM-DD */
  rateValidityDate: string | null;
  rateExpired: boolean | null;
  /** Montos en USD. */
  totalIncome: number | null;
  totalCost: number | null;
  projectedMargin: number | null;
  costingLocked: boolean | null;
  costingLockedAt: string | null;
  analyticAccountOdooId: number | null;
  analyticAccountName: string | null;
  quotedQty: number | null;
  realQty: number | null;
  qtyDeltaPct: number | null;
  grossWeightKg: number | null;
  odooCreatedAt: string | null;
  odooUpdatedAt: string | null;
  syncedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  /** Ordenados: consignatario, luego activos, luego por nombre. Puede venir vacío. */
  contacts: OdooConsigneeContact[];
  /** Lista de tracking del cliente en Odoo. Ausente en un backend anterior. */
  trackingContacts?: OdooTrackingContact[];
};

export type ImportShipmentSubState = { key: string; label: string | null };

/** Respuesta de `POST /shipments-tracking/by-importacion/:id/integrate`. */
export type ImportShipsgoIntegrateResult = {
  alreadyIntegrated: boolean;
  message: string;
  tracking: ShipmentTracking;
};
