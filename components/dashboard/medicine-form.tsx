'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface MedicineFormProps {
  medicineId?: number | null
  onClose: () => void
  onSuccess: () => void
}

export function MedicineForm({ medicineId, onClose, onSuccess }: MedicineFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    unit: 'tablets',
    minStock: 10,
    maxStock: 100,
    price: '',
    costPrice: '',
    manufacturer: '',
    description: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes('Stock') || name.includes('Price') ? (value ? parseFloat(value) : '') : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // This will be replaced with actual API call
      console.log('Form data:', formData)
      onSuccess()
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Medicine Name *</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Aspirin"
            required
          />
        </div>

        <div>
          <Label htmlFor="sku">SKU *</Label>
          <Input
            id="sku"
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder="e.g., ASP-001"
            required
          />
        </div>

        <div>
          <Label htmlFor="category">Category *</Label>
          <Input
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g., Analgesics"
            required
          />
        </div>

        <div>
          <Label htmlFor="unit">Unit of Measure</Label>
          <select
            id="unit"
            name="unit"
            value={formData.unit}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
          >
            <option>tablets</option>
            <option>capsules</option>
            <option>ml</option>
            <option>grams</option>
            <option>units</option>
            <option>boxes</option>
          </select>
        </div>

        <div>
          <Label htmlFor="manufacturer">Manufacturer</Label>
          <Input
            id="manufacturer"
            name="manufacturer"
            value={formData.manufacturer}
            onChange={handleChange}
            placeholder="e.g., Pharma Co."
          />
        </div>

        <div>
          <Label htmlFor="price">Selling Price ($) *</Label>
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="0.00"
            required
          />
        </div>

        <div>
          <Label htmlFor="costPrice">Cost Price ($)</Label>
          <Input
            id="costPrice"
            name="costPrice"
            type="number"
            step="0.01"
            value={formData.costPrice}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>

        <div>
          <Label htmlFor="minStock">Minimum Stock Level</Label>
          <Input
            id="minStock"
            name="minStock"
            type="number"
            value={formData.minStock}
            onChange={handleChange}
            min="0"
          />
        </div>

        <div>
          <Label htmlFor="maxStock">Maximum Stock Level</Label>
          <Input
            id="maxStock"
            name="maxStock"
            type="number"
            value={formData.maxStock}
            onChange={handleChange}
            min="0"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Additional notes..."
          className="w-full px-3 py-2 border rounded-md bg-background text-foreground min-h-24 font-inherit resize-none"
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Saving...' : medicineId ? 'Update Medicine' : 'Add Medicine'}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
