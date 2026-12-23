import type { Metadata } from 'next'
import { isAdminAuthenticated, isPinConfigured } from '@/lib/admin-auth'
import { getContent, getStorageMode } from '@/lib/content'
import AdminClient from '@/components/admin/AdminClient'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const authenticated = isAdminAuthenticated()
  const pinConfigured = isPinConfigured()
  const mode = getStorageMode()
  const initialContent = authenticated ? await getContent() : null

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      pinConfigured={pinConfigured}
      initialMode={mode}
      initialContent={initialContent}
    />
  )
}
