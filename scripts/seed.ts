import { db } from '@/lib/db'
import { medicines, suppliers, user, userRoles, settings } from '@/lib/db/schema'

const USER_ID = 'demo-user-' + Math.random().toString(36).substr(2, 9)

async function seed() {
  console.log('Starting seed...')

  // Create demo user
  await db.insert(user).values({
    id: USER_ID,
    name: 'Demo User',
    email: 'demo@example.com',
    emailVerified: true,
  })

  // Create user role
  await db.insert(userRoles).values({
    userId: USER_ID,
    role: 'admin',
    permissions: '*',
  })

  // Create settings
  await db.insert(settings).values({
    userId: USER_ID,
    theme: 'light',
    notifications: true,
    lowStockThreshold: 10,
    expiryAlertDays: 30,
  })

  // Create medicines
  const medicineData = [
    {
      userId: USER_ID,
      name: 'Aspirin',
      sku: 'ASP-001',
      category: 'Analgesics',
      unit: 'tablets',
      minStock: 10,
      maxStock: 100,
      price: '5.50',
      costPrice: '2.00',
      manufacturer: 'Pharma Co.',
      currentStock: 45,
    },
    {
      userId: USER_ID,
      name: 'Ibuprofen',
      sku: 'IBU-001',
      category: 'Anti-inflammatory',
      unit: 'tablets',
      minStock: 15,
      maxStock: 150,
      price: '6.50',
      costPrice: '2.50',
      manufacturer: 'MedCorp',
      currentStock: 78,
    },
    {
      userId: USER_ID,
      name: 'Paracetamol',
      sku: 'PAR-001',
      category: 'Analgesics',
      unit: 'tablets',
      minStock: 20,
      maxStock: 200,
      price: '4.50',
      costPrice: '1.50',
      manufacturer: 'HealthPharma',
      currentStock: 120,
    },
    {
      userId: USER_ID,
      name: 'Amoxicillin',
      sku: 'AMO-001',
      category: 'Antibiotics',
      unit: 'capsules',
      minStock: 5,
      maxStock: 50,
      price: '12.00',
      costPrice: '5.00',
      manufacturer: 'BioPharm',
      currentStock: 8,
    },
    {
      userId: USER_ID,
      name: 'Cough Syrup',
      sku: 'COU-001',
      category: 'Cough & Cold',
      unit: 'ml',
      minStock: 25,
      maxStock: 250,
      price: '8.50',
      costPrice: '3.00',
      manufacturer: 'ColdCare',
      currentStock: 35,
    },
  ]

  await db.insert(medicines).values(medicineData)

  // Create suppliers
  const supplierData = [
    {
      userId: USER_ID,
      name: 'Global Pharma Supplies',
      email: 'sales@globalpharma.com',
      phone: '+1-555-0101',
      address: '123 Medical Ave',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'USA',
      paymentTerms: 'Net 30',
      leadTime: 5,
      rating: '4.5',
    },
    {
      userId: USER_ID,
      name: 'Premium Medicine Distributor',
      email: 'orders@premiumdist.com',
      phone: '+1-555-0202',
      address: '456 Pharmacy Blvd',
      city: 'Los Angeles',
      state: 'CA',
      postalCode: '90001',
      country: 'USA',
      paymentTerms: 'Net 45',
      leadTime: 7,
      rating: '4.2',
    },
  ]

  await db.insert(suppliers).values(supplierData)

  console.log('Seed completed!')
}

seed().catch(console.error)
