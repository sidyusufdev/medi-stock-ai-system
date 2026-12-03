'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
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
import { deleteMedicine, getMedicines } from '@/app/actions/medicines'

interface MedicinesPageProps {
  addMedicineRequest?: number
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
}

export function MedicinesPage({ addMedicineRequest = 0 }: MedicinesPageProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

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
    const filtered = medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.sku.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredMedicines(filtered)
  }, [searchTerm, medicines])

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
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Medicine
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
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
