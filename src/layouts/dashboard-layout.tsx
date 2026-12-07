import { useQuery } from '@tanstack/react-query'
import { Suspense } from 'react'
import { Outlet } from 'react-router'

import { navCountersQuery } from '@/features/dashboard/api'
import { Spinner } from '@/shared/ui/spinner'

import { memberNav, supportNav } from './nav-config'
import { Sidebar } from './sidebar'

function Shell({ sidebar }: { sidebar: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh gap-5 bg-canvas p-6">
      {sidebar}
      <main className="flex min-w-0 flex-1 flex-col gap-4">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}

function PageFallback() {
  return (
    <div className="flex flex-1 items-center justify-center text-brand">
      <Spinner className="size-8" />
    </div>
  )
}

export function SupportLayout() {
  const { data: counters } = useQuery(navCountersQuery())
  return <Shell sidebar={<Sidebar items={supportNav} counters={counters} />} />
}

export function MemberLayout() {
  return <Shell sidebar={<Sidebar items={memberNav} showUser={false} />} />
}
