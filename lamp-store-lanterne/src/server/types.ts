/** A mistake the visitor can fix. The message is shown to them as it is. */
export class UserError extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}

export type Item = Record<string, unknown>;

export type Field = {
  /** a property of the item; "a.b" reaches one level into an object */
  name: string;
  label: string;
  /**
   * list: one entry per line. rows: one object per line, values split by "|".
   * multi: tick boxes. images: photos, uploaded or linked.
   */
  type: "text" | "textarea" | "number" | "checkbox" | "select" | "multi" | "list" | "rows" | "images";
  /** `data` is what gets stored for a ticked option when it isn't just the value */
  options?: { value: string; label: string; data?: Item }[];
  columns?: { key: string; label: string; number?: boolean; optional?: boolean }[];
  required?: boolean;
  min?: number;
  max?: number;
  /** images: keep one photo as plain text instead of a list */
  single?: boolean;
  /** number: stored multiplied by this, for example 100 to keep cents */
  scale?: number;
  help?: string;
};

export type CatalogKind = {
  kind: string;
  label: string;
  singular: string;
  /** property that holds the item's id */
  idKey: string;
  titleKey: string;
  /** columns shown in the admin list */
  columns: { key: string; label: string; money?: boolean; cents?: boolean }[];
  fields: Field[];
  /** what the site starts with, before anything is edited */
  seed: () => Item[];
  /** starting values for a new item; leave out when items are tied to the design and can't be added */
  blank?: () => Item;
  /** last look at an edited item before it's saved; throws UserError */
  check?: (item: Item) => void;
};

export type RecordKind = { kind: string; label: string; singular: string; prefix: string; statuses: string[] };

export type SettingField = {
  key: string;
  label: string;
  group: string;
  type?: "text" | "textarea" | "number" | "timezone";
  /** what the site ships with */
  value: string;
  /** true when `value` is made-up sample text the owner must replace */
  sample?: boolean;
  help?: string;
  /** the format the text must have, and what to tell the owner when it doesn't */
  pattern?: { test: RegExp; message: string };
};

export type Policy = { key: string; title: string; path: string; body: string };

export type Hold = { resource: string; units: number; capacity: number; soldOut: string };
export type StockLine = { kind: string; id: string; qty: number; name: string };

/** What a booking or order becomes once the server has checked and priced it. */
export type Draft = {
  customer: { name: string; email: string; phone?: string };
  /** minor units (cents) */
  total: number;
  /** minor units to pay now; 0 means no payment step */
  due: number;
  data: Item;
  holds?: Hold[];
  stock?: StockLine[];
};

export type PaymentStatus = "none" | "pending" | "paid" | "failed" | "refunded";

export type SiteRecord = {
  id: string;
  code: string;
  kind: string;
  status: string;
  payment_status: PaymentStatus;
  name: string;
  email: string;
  phone: string;
  total: number;
  due: number;
  currency: string;
  data: Item;
  token: string;
  released: number;
  created_at: number;
  updated_at: number;
  expires_at: number | null;
};

export type SummaryLine = { label: string; value: string };

export type AppConfig = {
  /** cookie prefix */
  key: string;
  currency: string;
  locale: string;
  catalog: CatalogKind[];
  records: RecordKind[];
  settings: SettingField[];
  policies: Policy[];
  /** the catalogue customers can review, "site" to review the business as a whole, or null */
  reviews: { kind: string } | "site" | null;
  /** checks and prices what a visitor sent, by record kind */
  drafts: Record<string, (input: Item) => Promise<Draft>>;
  /** the lines shown in emails and in the admin */
  summary: (r: SiteRecord) => SummaryLine[];
  /** where the customer lands, from the site root */
  resultPath: (r: SiteRecord) => string;
  /** whether visitors may cancel this themselves */
  canCancel: (r: SiteRecord) => boolean | Promise<boolean>;
  /** runs after a record is confirmed, for example to issue a gift card */
  onConfirmed?: (r: SiteRecord) => Promise<void>;
  /** runs after a record is cancelled, for example to block its gift card */
  onCancelled?: (r: SiteRecord) => Promise<void>;
  /** runs about once a minute while the server is up, for example to send gifts on their day */
  onTick?: () => Promise<void>;
  /** runs after an admin saves a catalogue item */
  onItemSaved?: (kind: string, before: Item | null, after: Item) => Promise<void>;
};
