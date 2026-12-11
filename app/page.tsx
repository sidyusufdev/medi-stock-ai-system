import { headers } from 'next/headers'
import { AuthForm } from '@/components/auth-form'
import { Dashboard } from '@/components/dashboard'
import { auth } from '@/lib/auth'

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return <AuthForm mode="sign-in" />
  }

  return (
    <main className="min-h-screen bg-background">
      <Dashboard user={session.user} />
    </main>
  )
}
