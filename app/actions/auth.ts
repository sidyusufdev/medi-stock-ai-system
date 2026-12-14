'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { userRoles, settings, user } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session
}

export async function initializeUserAccount() {
  const userId = await getUserId()

  // Check if user role exists
  const existingRole = await db
    .select()
    .from(userRoles)
    .where(eq(userRoles.userId, userId))
    .limit(1)

  if (!existingRole.length) {
    await db.insert(userRoles).values({
      userId,
      role: 'staff',
      permissions: null,
    })
  }

  // Check if settings exist
  const existingSettings = await db
    .select()
    .from(settings)
    .where(eq(settings.userId, userId))
    .limit(1)

  if (!existingSettings.length) {
    await db.insert(settings).values({
      userId,
      theme: 'light',
      notifications: true,
      lowStockThreshold: 10,
      expiryAlertDays: 30,
    })
  }

  return { success: true }
}

export async function getUserRole() {
  const userId = await getUserId()
  const role = await db
    .select()
    .from(userRoles)
    .where(eq(userRoles.userId, userId))
    .limit(1)

  return role[0] || { role: 'staff', permissions: null }
}

export async function getUserSettings() {
  const userId = await getUserId()
  const result = await db
    .select()
    .from(settings)
    .where(eq(settings.userId, userId))
    .limit(1)

  return result[0] || {
    theme: 'light',
    notifications: true,
    lowStockThreshold: 10,
    expiryAlertDays: 30,
  }
}

export async function saveUserSettings(data: {
  theme: 'light' | 'dark'
  notifications: boolean
  lowStockThreshold: number
  expiryAlertDays: number
}) {
  const userId = await getUserId()
  if (!Number.isInteger(data.lowStockThreshold) || data.lowStockThreshold < 0 || data.lowStockThreshold > 10000) {
    throw new Error('Low stock threshold must be a whole number from 0 to 10000')
  }
  if (!Number.isInteger(data.expiryAlertDays) || data.expiryAlertDays < 1 || data.expiryAlertDays > 365) {
    throw new Error('Expiry alert days must be a whole number from 1 to 365')
  }
  const existing = await db
    .select({ id: settings.id })
    .from(settings)
    .where(eq(settings.userId, userId))
    .limit(1)

  if (existing[0]) {
    await db
      .update(settings)
      .set({
        theme: data.theme,
        notifications: data.notifications,
        lowStockThreshold: data.lowStockThreshold,
        expiryAlertDays: data.expiryAlertDays,
        updatedAt: new Date(),
      })
      .where(eq(settings.id, existing[0].id))
  } else {
    await db.insert(settings).values({
      userId,
      theme: data.theme,
      notifications: data.notifications,
      lowStockThreshold: data.lowStockThreshold,
      expiryAlertDays: data.expiryAlertDays,
    })
  }

  return { success: true }
}

export async function updateProfileName(name: string) {
  const userId = await getUserId()
  const normalizedName = name.trim()
  if (!normalizedName) throw new Error('Name is required')

  await db
    .update(user)
    .set({ name: normalizedName, updatedAt: new Date() })
    .where(eq(user.id, userId))

  return { success: true, name: normalizedName }
}
