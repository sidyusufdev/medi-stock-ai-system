'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { userRoles, settings } from '@/lib/db/schema'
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
      role: 'admin',
      permissions: '*',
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

  return role[0] || null
}
