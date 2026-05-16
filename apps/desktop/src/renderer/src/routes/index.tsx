import { createFileRoute } from '@tanstack/react-router'
import { env } from '@g-ui/env/renderer'
import { trpc } from '../lib/trpc'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'

export const Route = createFileRoute('/')({
  component: Home
})

function Home() {
  const system = trpc.system.useQuery()
  const greet = trpc.greet.useQuery({ name: env.VITE_APP_NAME })

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{env.VITE_APP_NAME}</h1>
        <p className="text-muted-foreground">
          Electron + TanStack Router + tRPC + react-query.
        </p>
        {greet.data && (
          <p className="text-sm text-muted-foreground italic">{greet.data.message}</p>
        )}
      </header>

      <Card>
        <CardHeader>
          <CardTitle>System</CardTitle>
          <CardDescription>Runtime information reported by the main process.</CardDescription>
        </CardHeader>
        <CardContent>
          {system.isPending ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-5 w-1/3" />
            </div>
          ) : system.data ? (
            <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-3 text-sm">
              <Row label="Platform">
                <Badge variant="secondary">{system.data.platform}</Badge>
                <Badge variant="outline">{system.data.arch}</Badge>
              </Row>
              <Separator className="col-span-2" />
              <Row label="App">v{system.data.appVersion}</Row>
              <Separator className="col-span-2" />
              <Row label="Electron">{system.data.electron}</Row>
              <Separator className="col-span-2" />
              <Row label="Node">{system.data.node}</Row>
            </dl>
          ) : (
            <p className="text-sm text-destructive">
              {system.error?.message ?? 'Failed to load system info.'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2 font-mono">{children}</dd>
    </>
  )
}
