import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { RefreshCw, ShieldAlert } from 'lucide-react'
import { adminApi } from '../../../api/client'

const RateLimitAuditTab = () => {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        adminApi.getRateLimitAudit()
            .then(response => {
                if (!cancelled) setEvents(response.data?.data || [])
            })
            .catch(err => {
                if (!cancelled) setError(err.response?.data?.message || 'Failed to load rate-limit events.')
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => { cancelled = true }
    }, [])

    const loadEvents = async () => {
        setLoading(true)
        setError('')
        try {
            const response = await adminApi.getRateLimitAudit()
            setEvents(response.data?.data || [])
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load rate-limit events.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="space-y-6 text-[var(--text-primary)]">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Rate limit audit log</h2>
                    <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
                        Recent sign-in requests blocked after exceeding the configured limit.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={loadEvents}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--divider)] bg-[var(--bg-tertiary)] px-4 py-2.5 text-xs font-bold shadow-sm transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-50"
                >
                    <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
                </button>
            </header>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}

            <div className="overflow-hidden rounded-2xl border border-[var(--divider)] bg-[var(--bg-tertiary)] shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left">
                        <thead className="border-b border-[var(--divider)] bg-[var(--bg-secondary)]">
                            <tr>
                                <th className="px-5 py-4 text-[11px] font-bold text-[var(--text-muted)]">Time</th>
                                <th className="px-5 py-4 text-[11px] font-bold text-[var(--text-muted)]">IP address</th>
                                <th className="px-5 py-4 text-[11px] font-bold text-[var(--text-muted)]">Endpoint</th>
                                <th className="px-5 py-4 text-[11px] font-bold text-[var(--text-muted)]">Limit</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--divider)]">
                            {loading && events.length === 0 ? (
                                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-[var(--text-muted)]">Loading audit events…</td></tr>
                            ) : events.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-5 py-12 text-center">
                                        <ShieldAlert size={26} className="mx-auto mb-2 text-[var(--text-muted)]" />
                                        <p className="text-sm font-bold">No blocked sign-in requests</p>
                                        <p className="mt-1 text-xs text-[var(--text-muted)]">Rate-limit events will appear here when a request is blocked.</p>
                                    </td>
                                </tr>
                            ) : events.map(event => (
                                <tr key={event._id} className="hover:bg-[var(--bg-secondary)]">
                                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-[var(--text-muted)]">
                                        {format(new Date(event.occurredAt), 'MMM d, yyyy HH:mm:ss')}
                                    </td>
                                    <td className="px-5 py-4 font-mono text-xs">{event.ip}</td>
                                    <td className="px-5 py-4 text-xs font-bold">
                                        <span className="mr-2 rounded bg-[var(--bg-secondary)] px-2 py-1">{event.method}</span>
                                        {event.path}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[var(--text-muted)]">
                                        {event.limit} requests / {Math.round(event.windowMs / 60000)} min
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <footer className="border-t border-[var(--divider)] px-5 py-3 text-[11px] font-medium text-[var(--text-muted)]">
                    Showing up to 100 most recent events.
                </footer>
            </div>
        </section>
    )
}

export default RateLimitAuditTab
