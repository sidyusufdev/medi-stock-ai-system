import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { db } from '@/lib/db'
import { inventoryLogs, medicines } from '@/lib/db/schema'
import { eq, and, desc, sql } from 'drizzle-orm'

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session?.user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { message } = await request.json()

    if (!message) {
      return new Response('Message is required', { status: 400 })
    }

    const [medicineRows, logRows, lowStockRows] = await Promise.all([
      db.select().from(medicines).where(eq(medicines.userId, session.user.id)),
      db.select().from(inventoryLogs).where(eq(inventoryLogs.userId, session.user.id)).orderBy(desc(inventoryLogs.createdAt)),
      db.select().from(medicines).where(and(
        eq(medicines.userId, session.user.id),
        sql`${medicines.currentStock} <= ${medicines.minStock}`,
      )),
    ])
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    const expiringRows = medicineRows
      .filter((medicine) => medicine.expiryDate)
      .map((medicine) => ({
        name: medicine.name,
        days: Math.ceil((new Date(`${medicine.expiryDate}T00:00:00`).getTime() - now.getTime()) / 86400000),
      }))
      .filter((medicine) => medicine.days >= 0 && medicine.days <= 90)
      .sort((a, b) => a.days - b.days)

    const salesByMedicine = new Map<number, number>()
    logRows.filter((log) => log.type === 'sale').forEach((log) => {
      salesByMedicine.set(log.medicineId, (salesByMedicine.get(log.medicineId) || 0) + log.quantity)
    })
    const topSelling = [...salesByMedicine.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([medicineId, quantity]) => ({
        name: medicineRows.find((medicine) => medicine.id === medicineId)?.name || `Medicine #${medicineId}`,
        quantity,
      }))

    let response = ''
    const lowerMessage = message.toLowerCase()

    if (lowerMessage.includes('low stock')) {
      response = lowStockRows.length
        ? `There are ${lowStockRows.length} low-stock items: ${lowStockRows.map((medicine) => `${medicine.name} (${medicine.currentStock}/${medicine.minStock})`).join(', ')}.`
        : 'Good news: no medicines are currently below their minimum stock level.'
    } else if (lowerMessage.includes('expir')) {
      response = expiringRows.length
        ? `${expiringRows.length} medicine(s) expire within 90 days: ${expiringRows.map((medicine) => `${medicine.name} (${medicine.days} days)`).join(', ')}.`
        : 'No medicines are expiring within the next 90 days.'
    } else if (lowerMessage.includes('top')) {
      response = topSelling.length
        ? `Top-selling medicines by recorded sales: ${topSelling.map((item) => `${item.name} (${item.quantity} units)`).join(', ')}.`
        : 'No completed sales data is available yet.'
    } else if (lowerMessage.includes('recommend')) {
      const urgent = [...lowStockRows, ...medicineRows.filter((medicine) =>
        expiringRows.some((expiring) => expiring.name === medicine.name),
      )]
      response = urgent.length
        ? `Prioritize restocking or reviewing: ${urgent.slice(0, 5).map((medicine) => medicine.name).join(', ')}.`
        : 'Your current inventory has no urgent low-stock or near-expiry items. Continue tracking purchases and sales for demand-based recommendations.'
    } else {
      response =
        'I understand your question. To provide more detailed insights, I would need more data in your inventory system. Start by adding medicines and tracking their movements to get personalized recommendations.'
    }

    return Response.json({ message: response })
  } catch (error) {
    console.error('Chat error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
