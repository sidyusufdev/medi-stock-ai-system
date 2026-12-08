'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, QrCode, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MedicineForm } from './medicine-form'
import { addMedicine, deleteMedicine, getMedicines } from '@/app/actions/medicines'
import { MedicineCodeDialog } from './medicine-code'

interface MedicinesPageProps {
  addMedicineRequest?: number
  readOnly?: boolean
}

interface Medicine {
  id: number
  name: string
  sku: string
  category: string
  currentStock: number
  minStock: number
  price: string
  manufacturer: string
  batchNumber?: string
  expiryDate?: string | null
}

export function MedicinesPage({ addMedicineRequest = 0, readOnly = false }: MedicinesPageProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [codeMedicine, setCodeMedicine] = useState<Medicine | null>(null)
  const [importStatus, setImportStatus] = useState('')

  useEffect(() => {
    if (addMedicineRequest > 0) {
      setEditingId(null)
      setShowForm(true)
    }
  }, [addMedicineRequest])

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true)
        const rows = await getMedicines()
        setMedicines(rows.map((row) => ({
          id: row.id,
          name: row.name,
          sku: row.sku,
          category: row.category,
          currentStock: row.currentStock,
          minStock: row.minStock,
          price: row.price || '0',
          manufacturer: row.manufacturer || '',
          batchNumber: row.batchNumber || '',
          expiryDate: row.expiryDate,
        })))
      } catch (error) {
        console.error('Error fetching medicines:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMedicines()
  }, [])

  useEffect(() => {
    const filtered = medicines.filter((medicine) => {
      const term = searchTerm.toLowerCase()
      const matchesSearch =
        !term ||
        medicine.name.toLowerCase().includes(term) ||
        medicine.sku.toLowerCase().includes(term) ||
        medicine.category.toLowerCase().includes(term) ||
        medicine.manufacturer.toLowerCase().includes(term)

      const matchesCategory =
        categoryFilter === 'all' || medicine.category === categoryFilter
      const status = medicine.currentStock <= medicine.minStock
        ? 'low'
        : medicine.currentStock <= medicine.minStock * 1.5
          ? 'medium'
          : 'adequate'
      const matchesStatus = statusFilter === 'all' || status === statusFilter

      return matchesSearch && matchesCategory && matchesStatus
    })
    setFilteredMedicines(filtered)
  }, [searchTerm, categoryFilter, statusFilter, medicines])

  const handleFormClose = () => {
    setShowForm(false)
    setEditingId(null)
  }

  const handleMedicineAdded = () => {
    handleFormClose()
    getMedicines().then((rows) => {
      setMedicines(rows.map((row) => ({
        id: row.id,
        name: row.name,
        sku: row.sku,
        category: row.category,
        currentStock: row.currentStock,
        minStock: row.minStock,
        price: row.price || '0',
        manufacturer: row.manufacturer || '',
        batchNumber: row.batchNumber || '',
        expiryDate: row.expiryDate,
      })))
    })
  }

  const handleDelete = async (medicineId: number) => {
    if (!window.confirm('Are you sure you want to delete this medicine?')) return

    try {
      await deleteMedicine(medicineId)
      handleMedicineAdded()
    } catch (error) {
      console.error('Error deleting medicine:', error)
    }

    const parseCsvRows = (text: string) => {
      return text
        .replace(/^\uFEFF/, '')
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line) =>
          line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((cell) =>
            cell.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"').trim(),
          ) || [],
        )
    }

    const handleCsvImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setImportStatus('Please select a CSV file.')
        event.target.value = ''
        return
      }

      setImportStatus('Importing...')
      try {
        const rows = parseCsvRows(await file.text())
        if (rows.length < 2) throw new Error('CSV must contain headers and at least one medicine')

        const headers = rows[0].map((header) => header.toLowerCase().replace(/[\s_-]/g, ''))
        const existingRows = await getMedicines()
        const existingSkus = new Set(existingRows.map((medicine) => medicine.sku.toLowerCase()))
        let imported = 0
        let skipped = 0

        for (const row of rows.slice(1)) {
          const getValue = (name: string) => row[headers.indexOf(name)] || ''
          const name = getValue('name')
          const sku = getValue('sku')
          if (!name || !sku) {
            skipped += 1
            continue
          }
          if (existingSkus.has(sku.toLowerCase())) {
            skipped += 1
            continue
          }

          await addMedicine({
            name,
            sku,
            category: getValue('category') || 'General',
            unit: getValue('unit') || 'units',
            minStock: Number(getValue('minstock')) || 10,
            maxStock: Number(getValue('maxstock')) || 100,
            price: getValue('sellingprice') || getValue('price') || '0',
            costPrice: getValue('costprice') || undefined,
            manufacturer: getValue('manufacturer') || undefined,
            batchNumber: getValue('batch') || getValue('batchnumber') || undefined,
            expiryDate: getValue('expiry') || getValue('expirydate') || undefined,
            description: getValue('description') || undefined,
          })
          existingSkus.add(sku.toLowerCase())
          imported += 1
        }

        handleMedicineAdded()
        setImportStatus(`Imported ${imported} medicine(s); skipped ${skipped}.`)
      } catch (reason) {
        setImportStatus(reason instanceof Error ? reason.message : 'Unable to import CSV')
      } finally {
        event.target.value = ''
      }
    }
  }

  const getStockStatus = (current: number, min: number) => {
    if (current <= min) return { label: 'Low', color: 'text-red-600 bg-red-50' }
    if (current <= min * 1.5) return { label: 'Medium', color: 'text-orange-600 bg-orange-50' }
    return { label: 'Adequate', color: 'text-green-600 bg-green-50' }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medicines</h1>
          <p className="text-muted-foreground">Manage your medicine inventory</p>
        </div>
        <div className="flex gap-2">
          {!readOnly && (
            <>
              <input
                id="medicine-csv-import"
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={handleCsvImport}
              />
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => document.getElementById('medicine-csv-import')?.click()}
              >
                <Upload className="w-4 h-4" />
                Import CSV
              </Button>
            </>
          )}
          <Button onClick={() => setShowForm(true)} className="gap-2" disabled={readOnly}>
            <Plus className="w-4 h-4" />
            Add Medicine
          </Button>
        </div>
      </div>

      {importStatus && (
        <p role="status" className="rounded-md border bg-muted px-3 py-2 text-sm">
          {importStatus}
        </p>
      )}

      {/* Search Bar */}
      <div className="flex flex-col gap-2 md:flex-row">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search name, SKU, category, or manufacturer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 border rounded-md bg-background text-foreground"
        >
          <option value="all">All Categories</option>
          {Array.from(new Set(medicines.map((medicine) => medicine.category))).sort().map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border rounded-md bg-background text-foreground"
        >
          <option value="all">All Stock Statuses</option>
          <option value="low">Low Stock</option>
          <option value="medium">Medium Stock</option>
          <option value="adequate">Adequate Stock</option>
        </select>
      </div>

      {/* Form Modal */}
      {showForm && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</CardTitle>
            <CardDescription>Fill in the details below</CardDescription>
          </CardHeader>
          <CardContent>
            <MedicineForm onClose={handleFormClose} onSuccess={handleMedicineAdded} medicineId={editingId} />
          </CardContent>
        </Card>
      )}

      {codeMedicine && (
        <MedicineCodeDialog
          open={Boolean(codeMedicine)}
          onOpenChange={(open) => {
            if (!open) setCodeMedicine(null)
          }}
          medicineName={codeMedicine.name}
          sku={codeMedicine.sku}
          batchNumber={codeMedicine.batchNumber}
        />
      )}

      {/* Medicines Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory ({filteredMedicines.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading medicines...</p>
            </div>
          ) : filteredMedicines.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {medicines.length === 0 ? 'No medicines added yet' : 'No medicines match your search'}
              </p>
              {medicines.length === 0 && (
                <Button onClick={() => setShowForm(true)} variant="outline" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Your First Medicine
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium">Name</th>
                    <th className="text-left py-3 px-4 font-medium">SKU</th>
                    <th className="text-left py-3 px-4 font-medium">Category</th>
                    <th className="text-center py-3 px-4 font-medium">Stock</th>
                    <th className="text-center py-3 px-4 font-medium">Status</th>
                    <th className="text-left py-3 px-4 font-medium">Batch</th>
                    <th className="text-left py-3 px-4 font-medium">Expiry</th>
                    <th className="text-right py-3 px-4 font-medium">Price</th>
                    <th className="text-center py-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMedicines.map((medicine) => {
                    const status = getStockStatus(medicine.currentStock, medicine.minStock)
                    return (
                      <tr key={medicine.id} className="border-b hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4 font-medium">{medicine.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{medicine.sku}</td>
                        <td className="py-3 px-4 text-muted-foreground">{medicine.category}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-semibold">{medicine.currentStock}</span>
                          <span className="text-xs text-muted-foreground ml-1">({medicine.minStock} min)</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {medicine.batchNumber || '-'}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {medicine.expiryDate
                            ? new Date(`${medicine.expiryDate}T00:00:00`).toLocaleDateString()
                            : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-medium">${medicine.price}</td>
                        <td className="py-3 px-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button variant="ghost" size="sm">
                                  ⋮
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setCodeMedicine(medicine)}
                                className="cursor-pointer"
                              >
                                <QrCode className="w-4 h-4 mr-2" />
                                Barcode / QR
                              </DropdownMenuItem>
                              {!readOnly && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingId(medicine.id)
                                      setShowForm(true)
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <Edit2 className="w-4 h-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleDelete(medicine.id)} className="cursor-pointer text-red-600">
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
