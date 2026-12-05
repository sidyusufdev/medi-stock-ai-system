import { pgTable, text, timestamp, boolean, decimal, integer, date, serial } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ============ Better Auth Tables ============
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull(),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull(),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// ============ MediStock App Tables ============
export const medicines = pgTable('medicines', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  sku: text('sku').notNull(),
  category: text('category').notNull(),
  unit: text('unit').notNull(),
  minStock: integer('minStock').notNull().default(10),
  maxStock: integer('maxStock').notNull().default(100),
  currentStock: integer('currentStock').notNull().default(0),
  price: decimal('price', { precision: 10, scale: 2 }),
  costPrice: decimal('costPrice', { precision: 10, scale: 2 }),
  manufacturer: text('manufacturer'),
  batchNumber: text('batchNumber'),
  expiryDate: date('expiryDate'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const suppliers = pgTable('suppliers', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  postalCode: text('postalCode'),
  country: text('country'),
  paymentTerms: text('paymentTerms'),
  leadTime: integer('leadTime'),
  rating: decimal('rating', { precision: 3, scale: 2 }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const inventoryLogs = pgTable('inventory_logs', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  medicineId: integer('medicineId').notNull(),
  type: text('type').notNull(), // 'purchase', 'sale', 'adjustment', 'loss'
  quantity: integer('quantity').notNull(),
  previousStock: integer('previousStock').notNull(),
  newStock: integer('newStock').notNull(),
  reference: text('reference'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const purchases = pgTable('purchases', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  medicineId: integer('medicineId').notNull(),
  supplierId: integer('supplierId').notNull(),
  quantity: integer('quantity').notNull(),
  unitCost: decimal('unitCost', { precision: 10, scale: 2 }).notNull(),
  totalCost: decimal('totalCost', { precision: 12, scale: 2 }).notNull(),
  purchaseDate: date('purchaseDate').notNull(),
  expiryDate: date('expiryDate'),
  status: text('status').notNull().default('pending'), // 'pending', 'received', 'cancelled'
  invoiceNumber: text('invoiceNumber'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const sales = pgTable('sales', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  medicineId: integer('medicineId').notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unitPrice', { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal('totalPrice', { precision: 12, scale: 2 }).notNull(),
  saleDate: date('saleDate').notNull(),
  customerName: text('customerName'),
  paymentMethod: text('paymentMethod'),
  status: text('status').notNull().default('completed'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const expiryAlerts = pgTable('expiry_alerts', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  medicineId: integer('medicineId').notNull(),
  expiryDate: date('expiryDate').notNull(),
  quantity: integer('quantity').notNull(),
  status: text('status').notNull().default('active'), // 'active', 'resolved', 'dismissed'
  severity: text('severity').notNull(), // 'low', 'medium', 'high', 'critical'
  daysUntilExpiry: integer('daysUntilExpiry'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const userRoles = pgTable('user_roles', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  role: text('role').notNull().default('staff'), // 'admin', 'staff'
  permissions: text('permissions'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const settings = pgTable('settings', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  theme: text('theme').notNull().default('light'), // 'light', 'dark'
  notifications: boolean('notifications').default(true),
  lowStockThreshold: integer('lowStockThreshold').default(10),
  expiryAlertDays: integer('expiryAlertDays').default(30),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// ============ Relations ============
export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  medicines: many(medicines),
  suppliers: many(suppliers),
  inventoryLogs: many(inventoryLogs),
  purchases: many(purchases),
  sales: many(sales),
  expiryAlerts: many(expiryAlerts),
  userRoles: many(userRoles),
  settings: many(settings),
}))

export const medicinesRelations = relations(medicines, ({ many }) => ({
  inventoryLogs: many(inventoryLogs),
  purchases: many(purchases),
  sales: many(sales),
  expiryAlerts: many(expiryAlerts),
}))

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  purchases: many(purchases),
}))

export const purchasesRelations = relations(purchases, ({ one }) => ({
  medicine: one(medicines, { fields: [purchases.medicineId], references: [medicines.id] }),
  supplier: one(suppliers, { fields: [purchases.supplierId], references: [suppliers.id] }),
}))
