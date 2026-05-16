import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: About
})

function About() {
  return (
    <section>
      <h2>About</h2>
      <p>File-based routes live under <code>src/renderer/src/routes</code>.</p>
    </section>
  )
}
