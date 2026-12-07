'use client'

import { useEffect, useState } from 'react'
import { Building2, Edit2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { addSupplier, deleteSupplier, getSuppliers, updateSupplier } from '@/app/actions/medicines'

interface Supplier {
  id: number
  name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  paymentTerms: string | null
  leadTime: number | null
  rating: string | null
}

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  paymentTerms: '',
  leadTime: '',
  rating: '',
}

export function SuppliersPage({ readOnly = false }: { readOnly?: boolean }) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadSuppliers = async () => {
    const rows = await getSuppliers()
    setSuppliers(rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      city: row.city,
      paymentTerms: row.paymentTerms,
      leadTime: row.leadTime,
      rating: row.rating,
    })))
  }

  useEffect(() => {
    void loadSuppliers()
  }, [])

  const openEdit = (supplier: Supplier) => {
    setEditingId(supplier.id)
    setForm({
      name: supplier.name,
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      city: supplier.city || '',
      paymentTerms: supplier.paymentTerms || '',
      leadTime: supplier.leadTime?.toString() || '',
      rating: supplier.rating || '',
    })
    setShowForm(true)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        city: form.city.trim() || undefined,
        paymentTerms: form.paymentTerms.trim() || undefined,
        leadTime: form.leadTime ? Number(form.leadTime) : undefined,
        rating: form.rating || undefined,
      }
      if (editingId) await updateSupplier(editingId, payload)
      else await addSupplier(payload)
      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
      await loadSuppliers()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this supplier?')) return
    await deleteSupplier(id)
    await loadSuppliers()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Suppliers</h1>
          <p className="text-muted-foreground">Manage supplier contacts and procurement terms</p>
        </div>
        {!readOnly && (
          <Button onClick={() => { setEditingId(null); setForm(emptyForm); setShowForm(true) }} className="gap-2">
            <Plus className="w-4 h-4" /> Add Supplier
          </Button>
        )}
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Supplier' : 'New Supplier'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                ['name', 'Supplier Name', 'text'],
                ['email', 'Email', 'email'],
                ['phone', 'Phone', 'tel'],
                ['address', 'Address', 'text'],
                ['city', 'City', 'text'],
                ['paymentTerms', 'Payment Terms', 'text'],
                ['leadTime', 'Lead Time (days)', 'number'],
                ['rating', 'Rating (0-5)', 'number'],
              ].map(([field, label, type]) => (
                <div key={field}>
                  <Label htmlFor={field}>{label}</Label>
                  <Input
                    id={field}
                    type={type}
                    value={form[field as keyof typeof form]}
                    onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
                    required={field === 'name'}
                    min={field === 'rating' ? '0' : field === 'leadTime' ? '0' : undefined}
                    max={field === 'rating' ? '5' : undefined}
                    step={field === 'rating' ? '0.1' : undefined}
                  />
                </div>
              ))}
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Supplier'}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {suppliers.map((supplier) => (
          <Card key={supplier.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-teal-100 p-2 text-teal-700"><Building2 className="h-5 w-5" /></div>
                  <div>
                    <CardTitle className="text-base">{supplier.name}</CardTitle>
                    <CardDescription>{supplier.city || 'Location not set'}</CardDescription>
                  </div>
                </div>
                {!readOnly && (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(supplier)}><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(supplier.id)} className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              {supplier.email && <p>{supplier.email}</p>}
              {supplier.phone && <p>{supplier.phone}</p>}
              <p>Payment: {supplier.paymentTerms || 'Not set'} | Lead: {supplier.leadTime ?? '-'} days</p>
              {supplier.rating && <p>Rating: {supplier.rating}/5</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
