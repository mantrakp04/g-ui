import { createFileRoute } from '@tanstack/react-router'
import { env } from '@g-ui/env/renderer'
import { trpc } from '../lib/trpc'

export const Route = createFileRoute('/')({
  component: Home
})

function Home() {
  const system = trpc.system.useQuery()
  const greet = trpc.greet.useQuery({ name: env.VITE_APP_NAME })

  return (
    <section>
      <h1>{env.VITE_APP_NAME}</h1>
      <p>Electron + TanStack Router + tRPC + react-query.</p>

      {greet.data && <p>{greet.data.message}</p>}

      {system.isPending ? (
        <p>Loading system info…</p>
      ) : system.data ? (
        <ul>
          <li>platform: {system.data.platform} ({system.data.arch})</li>
          <li>app: v{system.data.appVersion}</li>
          <li>electron: {system.data.electron}</li>
          <li>node: {system.data.node}</li>
        </ul>
      ) : null}
    </section>
  )
}
