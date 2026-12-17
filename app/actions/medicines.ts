'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { medicines, inventoryLogs, suppliers, purchases, expiryAlerts, userRoles } from '@/lib/db/schema'
import { eq, and, desc, like, or, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function requireUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

async function requireAdmin() {
  const userId = await requireUserId()
  const role = await db.select({ role: userRoles.role })
    .from(userRoles)
    .where(eq(userRoles.userId, userId))
    .limit(1)
  if (role[0]?.role !== 'admin') throw new Error('Forbidden')
  return userId
}

export async function addMedicine(data: {
  name: string
  sku: string
  category: string
  unit: string
  minStock: number
  maxStock: number
  price: string
  costPrice?: string
  manufacturer?: string
  batchNumber?: string
  expiryDate?: string
  description?: string
}) {
  const userId = await requireAdmin()

  const result = await db
    .insert(medicines)
    .values({
      userId,
      name: data.name,
      sku: data.sku,
      category: data.category,
      unit: data.unit,
      minStock: data.minStock,
      maxStock: data.maxStock,
      price: data.price,
      costPrice: data.costPrice,
      manufacturer: data.manufacturer,
      batchNumber: data.batchNumber,
      expiryDate: data.expiryDate,
      description: data.description,
      currentStock: 0,
    })
    .returning()

  revalidatePath('/medicines')
  return result[0]
}

export async function getMedicines(searchTerm?: string) {
  const userId = await requireUserId()

  const conditions = [eq(medicines.userId, userId)]

  if (searchTerm) {
    const searchCondition = or(
      like(medicines.name, `%${searchTerm}%`),
      like(medicines.sku, `%${searchTerm}%`),
    )
    if (searchCondition) conditions.push(searchCondition)
  }

  return await db
    .select()
    .from(medicines)
    .where(and(...conditions))
    .orderBy(desc(medicines.createdAt))
}

export async function getMedicineById(id: number) {
  const userId = await requireUserId()

  const result = await db
    .select()
    .from(medicines)
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))
    .limit(1)

  return result[0] || null
}

type MedicineUpdate = Partial<Pick<
  typeof medicines.$inferInsert,
  'name' | 'description' | 'sku' | 'category' | 'unit' | 'minStock' | 'maxStock' |
  'price' | 'costPrice' | 'manufacturer' | 'batchNumber' | 'expiryDate'
>>

export async function updateMedicine(id: number, data: MedicineUpdate) {
  const userId = await requireAdmin()

  const result = await db
    .update(medicines)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))
    .returning()

  revalidatePath('/medicines')
  return result[0] || null
}

export async function deleteMedicine(id: number) {
  const userId = await requireAdmin()

  const result = await db.delete(medicines).where(and(eq(medicines.id, id), eq(medicines.userId, userId))).returning()

  revalidatePath('/medicines')
  return result[0] || null
}

export async function updateMedicineStock(
  medicineId: number,
  quantity: number,
  type: 'purchase' | 'sale' | 'adjustment' | 'loss',
  reference?: string,
  notes?: string,
) {
  const userId = await requireUserId()
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive whole number')
  }

  const newStock = await db.transaction(async (tx) => {
    const [medicine] = await tx
      .select({ currentStock: medicines.currentStock })
      .from(medicines)
      .where(and(eq(medicines.id, medicineId), eq(medicines.userId, userId)))
      .limit(1)
      .for('update')

    if (!medicine) throw new Error('Medicine not found')

    const previousStock = medicine.currentStock
    let updatedStock: number

    switch (type) {
      case 'purchase':
      case 'adjustment':
        updatedStock = previousStock + quantity
        break
      case 'sale':
      case 'loss':
        if (previousStock < quantity) throw new Error('Insufficient stock')
        updatedStock = previousStock - quantity
        break
      default:
        throw new Error('Invalid inventory movement type')
    }

    await tx
      .update(medicines)
      .set({ currentStock: updatedStock, updatedAt: new Date() })
      .where(and(eq(medicines.id, medicineId), eq(medicines.userId, userId)))

    await tx.insert(inventoryLogs).values({
      userId,
      medicineId,
      type,
      quantity,
      previousStock,
      newStock: updatedStock,
      reference,
      notes,
    })

    return updatedStock
  })

  revalidatePath('/medicines')
  revalidatePath('/')
  return newStock
}

export async function getLowStockMedicines() {
  const userId = await requireUserId()

  return await db
    .select()
    .from(medicines)
    .where(
      and(
        eq(medicines.userId, userId),
        sql`${medicines.currentStock} < ${medicines.minStock}`,
      ),
    )
    .orderBy(medicines.currentStock)
}

export async function getReorderSuggestions() {
  const medicinesToReorder = await getLowStockMedicines()
  return medicinesToReorder.map((medicine) => ({
    ...medicine,
    reorderQuantity: Math.max(0, medicine.maxStock - medicine.currentStock),
  }))
}

export async function getExpiryAlerts(daysAhead = 90) {
  const userId = await requireUserId()
  const rows = await db
    .select()
    .from(medicines)
    .where(and(eq(medicines.userId, userId), sql`${medicines.expiryDate} is not null`))

  const savedStatuses = await db
    .select({
      medicineId: expiryAlerts.medicineId,
      status: expiryAlerts.status,
    })
    .from(expiryAlerts)
    .where(eq(expiryAlerts.userId, userId))

  const statusByMedicine = new Map(
    savedStatuses.map((alert) => [alert.medicineId, alert.status]),
  )

  const now = new Date()
  now.setHours(0, 0, 0, 0)

  return rows
    .filter((medicine) => medicine.expiryDate)
    .map((medicine) => {
      const expiryDate = new Date(`${medicine.expiryDate}T00:00:00`)
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / 86400000)

      let severity: 'low' | 'medium' | 'high' | 'critical'
      if (daysUntilExpiry < 0 || daysUntilExpiry <= 7) severity = 'critical'
      else if (daysUntilExpiry <= 30) severity = 'high'
      else if (daysUntilExpiry <= 60) severity = 'medium'
      else severity = 'low'

      return {
        id: medicine.id,
        medicineId: medicine.id,
        medicineName: medicine.name,
        batchNumber: medicine.batchNumber || '',
        expiryDate: medicine.expiryDate,
        quantity: medicine.currentStock || 0,
        daysUntilExpiry,
        severity,
        status: statusByMedicine.get(medicine.id) === 'active'
          ? 'active'
          : statusByMedicine.get(medicine.id) || 'active',
      }
    })
    .filter((alert) =>
      alert.daysUntilExpiry <= daysAhead
      && alert.status === 'active',
    )
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
}

export async function resolveExpiryAlert(medicineId: number) {
  const userId = await requireUserId()

  const result = await db.transaction(async (tx) => {
    const [medicine] = await tx
      .select({
        id: medicines.id,
        expiryDate: medicines.expiryDate,
        currentStock: medicines.currentStock,
      })
      .from(medicines)
      .where(and(eq(medicines.id, medicineId), eq(medicines.userId, userId)))
      .limit(1)

    if (!medicine) return null

    await tx
      .update(medicines)
      .set({ expiryDate: null, updatedAt: new Date() })
      .where(and(eq(medicines.id, medicineId), eq(medicines.userId, userId)))

    const [existing] = await tx
      .select({ id: expiryAlerts.id })
      .from(expiryAlerts)
      .where(and(
        eq(expiryAlerts.userId, userId),
        eq(expiryAlerts.medicineId, medicineId),
      ))
      .limit(1)

    const alertValues = {
      userId,
      medicineId,
      expiryDate: medicine.expiryDate!,
      quantity: medicine.currentStock,
      status: 'resolved',
      severity: 'low',
    }

    if (existing) {
      await tx
        .update(expiryAlerts)
        .set({ ...alertValues, updatedAt: new Date() })
        .where(eq(expiryAlerts.id, existing.id))
    } else {
      await tx.insert(expiryAlerts).values(alertValues)
    }

    return medicine
  })

  revalidatePath('/expiry')
  revalidatePath('/')
  return result ? { id: result.id } : null
}

export async function dismissExpiryAlert(medicineId: number) {
  const userId = await requireUserId()

  const result = await db.transaction(async (tx) => {
    const [medicine] = await tx
      .select({
        id: medicines.id,
        expiryDate: medicines.expiryDate,
        currentStock: medicines.currentStock,
      })
      .from(medicines)
      .where(and(eq(medicines.id, medicineId), eq(medicines.userId, userId)))
      .limit(1)

    if (!medicine?.expiryDate) return null

    const [existing] = await tx
      .select({ id: expiryAlerts.id })
      .from(expiryAlerts)
      .where(and(
        eq(expiryAlerts.userId, userId),
        eq(expiryAlerts.medicineId, medicineId),
      ))
      .limit(1)

    const alertValues = {
      userId,
      medicineId,
      expiryDate: medicine.expiryDate,
      quantity: medicine.currentStock,
      status: 'dismissed',
      severity: 'low',
    }

    if (existing) {
      await tx
        .update(expiryAlerts)
        .set({ ...alertValues, updatedAt: new Date() })
        .where(eq(expiryAlerts.id, existing.id))
    } else {
      await tx.insert(expiryAlerts).values(alertValues)
    }

    return medicine
  })

  revalidatePath('/expiry')
  revalidatePath('/')
  return result ? { id: result.id } : null
}

export async function getInventoryLogs(medicineId?: number) {
  const userId = await requireUserId()

  const conditions = [eq(inventoryLogs.userId, userId)]

  if (medicineId) {
    conditions.push(eq(inventoryLogs.medicineId, medicineId))
  }

  return await db
    .select()
    .from(inventoryLogs)
    .where(and(...conditions))
    .orderBy(desc(inventoryLogs.createdAt))
}

export async function undoInventoryLog(logId: number) {
  const userId = await requireUserId()
  const restoredStock = await db.transaction(async (tx) => {
    const [log] = await tx
      .select()
      .from(inventoryLogs)
      .where(and(eq(inventoryLogs.id, logId), eq(inventoryLogs.userId, userId)))
      .limit(1)
      .for('update')

    if (!log) throw new Error('Inventory log not found')

    const [medicine] = await tx
      .select({ currentStock: medicines.currentStock })
      .from(medicines)
      .where(and(eq(medicines.id, log.medicineId), eq(medicines.userId, userId)))
      .limit(1)
      .for('update')

    if (!medicine) throw new Error('Medicine not found')

    const undoReference = `undo-log-${logId}`
    const [existingUndo] = await tx
      .select({ id: inventoryLogs.id })
      .from(inventoryLogs)
      .where(and(eq(inventoryLogs.userId, userId), eq(inventoryLogs.reference, undoReference)))
      .limit(1)

    if (existingUndo) throw new Error('This movement has already been undone')

    const [latestMovement] = await tx
      .select({ id: inventoryLogs.id })
      .from(inventoryLogs)
      .where(and(
        eq(inventoryLogs.userId, userId),
        eq(inventoryLogs.medicineId, log.medicineId),
      ))
      .orderBy(desc(inventoryLogs.id))
      .limit(1)

    if (latestMovement?.id !== log.id || medicine.currentStock !== log.newStock) {
      throw new Error('Cannot undo a movement after the stock has changed')
    }

    await tx
      .update(medicines)
      .set({ currentStock: log.previousStock, updatedAt: new Date() })
      .where(and(eq(medicines.id, log.medicineId), eq(medicines.userId, userId)))

    await tx.insert(inventoryLogs).values({
      userId,
      medicineId: log.medicineId,
      type: 'adjustment',
      quantity: Math.abs(log.newStock - log.previousStock),
      previousStock: medicine.currentStock,
      newStock: log.previousStock,
      reference: undoReference,
      notes: `Undo of ${log.type} movement #${log.id}`,
    })

    return log.previousStock
  })

  revalidatePath('/medicines')
  revalidatePath('/inventory')
  revalidatePath('/')
  return restoredStock
}

export async function getSuppliers() {
  const userId = await requireUserId()
  return db
    .select()
    .from(suppliers)
    .where(eq(suppliers.userId, userId))
    .orderBy(desc(suppliers.createdAt))
}

export async function getSupplierPerformanceReport() {
  const userId = await requireUserId()

  return db
    .select({
      name: suppliers.name,
      rating: suppliers.rating,
      leadTime: suppliers.leadTime,
      paymentTerms: suppliers.paymentTerms,
      orderCount: sql<number>`count(${purchases.id})::int`,
      unitsOrdered: sql<number>`coalesce(sum(${purchases.quantity}), 0)::int`,
      totalSpend: sql<string>`coalesce(sum(${purchases.totalCost}), 0)::text`,
    })
    .from(suppliers)
    .leftJoin(
      purchases,
      and(
        eq(purchases.supplierId, suppliers.id),
        eq(purchases.userId, userId),
      ),
    )
    .where(eq(suppliers.userId, userId))
    .groupBy(
      suppliers.id,
      suppliers.name,
      suppliers.rating,
      suppliers.leadTime,
      suppliers.paymentTerms,
    )
    .orderBy(desc(sql`count(${purchases.id})`))
}

export async function addSupplier(data: {
  name: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  postalCode?: string
  country?: string
  paymentTerms?: string
  leadTime?: number
  rating?: string
}) {
  const userId = await requireAdmin()
  const result = await db.insert(suppliers).values({
    userId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    address: data.address,
    city: data.city,
    state: data.state,
    postalCode: data.postalCode,
    country: data.country,
    paymentTerms: data.paymentTerms,
    leadTime: data.leadTime,
    rating: data.rating,
  }).returning()
  revalidatePath('/')
  return result[0]
}

type SupplierUpdate = Partial<Pick<
  typeof suppliers.$inferInsert,
  'name' | 'email' | 'phone' | 'address' | 'city' | 'state' | 'postalCode' |
  'country' | 'paymentTerms' | 'leadTime' | 'rating'
>>

export async function updateSupplier(id: number, data: SupplierUpdate) {
  const userId = await requireAdmin()
  const result = await db.update(suppliers)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(suppliers.id, id), eq(suppliers.userId, userId)))
    .returning()
  revalidatePath('/')
  return result[0] || null
}

export async function deleteSupplier(id: number) {
  const userId = await requireAdmin()
  const result = await db.delete(suppliers)
    .where(and(eq(suppliers.id, id), eq(suppliers.userId, userId)))
    .returning()
  revalidatePath('/')
  return result[0] || null
}

