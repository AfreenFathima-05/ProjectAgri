import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import { API_BASE_URL } from '../services/api'

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" description="Application preferences. Most options arrive with the backend." />
      <section className="card card-pad mb-4">
        <h2 className="font-semibold">Data source</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="label">Mode</dt><dd className="font-medium">Demo (mock data)</dd></div>
          <div><dt className="label">Planned API URL</dt><dd className="font-medium break-all">{API_BASE_URL}</dd></div>
        </dl>
      </section>
      <EmptyState title="No settings to change yet" text="Units, notification preferences and sensor setup will appear here once the backend is connected." />
    </>
  )
}
