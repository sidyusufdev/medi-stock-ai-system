import { Dashboard } from '@/components/dashboard'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Dashboard user={{ id: 'guest-user', name: 'Guest User', email: 'guest@medistock.local' }} />
    </main>
  )
}
