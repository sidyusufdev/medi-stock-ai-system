'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { medicines, inventoryLogs } from '@/lib/db/schema'
import { eq, and, desc, like, lt, or, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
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
  description?: string
}) {
  const userId = await getUserId()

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
      description: data.description,
      currentStock: 0,
    })
    .returning()

  revalidatePath('/medicines')
  return result[0]
}

export async function getMedicines(searchTerm?: string) {
  const userId = await getUserId()

  const conditions = [eq(medicines.userId, userId)]

  if (searchTerm) {
    conditions.push(
      or(
        like(medicines.name, `%${searchTerm}%`),
        like(medicines.sku, `%${searchTerm}%`),
      ),
    )
  }

  return await db
    .select()
    .from(medicines)
    .where(and(...conditions))
    .orderBy(desc(medicines.createdAt))
}

export async function getMedicineById(id: number) {
  const userId = await getUserId()

  const result = await db
    .select()
    .from(medicines)
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))
    .limit(1)

  return result[0] || null
}

export async function updateMedicine(id: number, data: Partial<typeof medicines.$inferInsert>) {
  const userId = await getUserId()

  const result = await db
    .update(medicines)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))
    .returning()

  revalidatePath('/medicines')
  return result[0] || null
}

export async function deleteMedicine(id: number) {
  const userId = await getUserId()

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
  const userId = await getUserId()

  const medicine = await getMedicineById(medicineId)
  if (!medicine) throw new Error('Medicine not found')

  const previousStock = medicine.currentStock || 0
  let newStock = previousStock

  if (type === 'purchase' || type === 'adjustment') {
    newStock = previousStock + quantity
  } else if (type === 'sale' || type === 'loss') {
    if (previousStock < quantity) {
      throw new Error('Insufficient stock')
    }
    newStock = previousStock - quantity
  }

  // Update medicine stock
  await db
    .update(medicines)
    .set({ currentStock: newStock, updatedAt: new Date() })
    .where(eq(medicines.id, medicineId))

  // Log the transaction
  await db.insert(inventoryLogs).values({
    userId,
    medicineId,
    type,
    quantity,
    previousStock,
    newStock,
    reference,
    notes,
  })

  revalidatePath('/medicines')
  revalidatePath('/')
  return newStock
}

export async function getLowStockMedicines() {
  const userId = await getUserId()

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

export async function getInventoryLogs(medicineId?: number) {
  const userId = await getUserId()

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

