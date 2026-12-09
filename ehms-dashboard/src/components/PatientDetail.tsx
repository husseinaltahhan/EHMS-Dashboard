import { useEffect, useState } from 'react'
import { ChevronLeft, Pencil, Play, Square } from 'lucide-react'
import { Card } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import Indicators from './Indicators'
import HeartRateChart, { type Point } from './HeartRateChart'
import DescriptionCard from './DescriptionCard'
import EcgCard from './EcgCard'
import PatientForm from './PatientForm'
import usePatients from '../hooks/usePatients'
import usePatientDetail from '../hooks/usePatientDetail'

const HISTORY_S = 10 * 60 // matches HISTORY_S in the backend
const LABEL = "text-[0.625rem] font-medium tracking-wider text-muted-foreground uppercase"

function clock(date: Date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

function ago(seconds: number) {
    if (seconds < 60) return "just now"
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} min ago`
    return `${Math.floor(minutes / 60)} h ${minutes % 60} min ago`
}

function RangeBadge({ ok }: { ok: boolean }) {
    return ok
        ? <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">In range</Badge>
        : <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300">Out of range</Badge>
}

interface VitalProps {
    title: React.ReactNode
    badge?: React.ReactNode
    value: React.ReactNode
    unit: string
    note: string
    valueClass?: string
}

function VitalCard({ title, badge, value, unit, note, valueClass }: VitalProps) {
    return (
        <Card className="gap-3 px-5 py-5">
            <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{title}</span>
                {badge}
            </div>
            <p className="flex items-baseline gap-1.5">
                <span className={`font-heading text-5xl font-semibold ${valueClass ?? ""}`}>{value}</span>
                <span className="text-sm text-muted-foreground">{unit}</span>
            </p>
            <p className="text-muted-foreground">{note}</p>
        </Card>
    )
}

interface Props {
    bandId: string
}

function PatientDetail({ bandId }: Props) {
    const live = usePatients().find((p) => p.id === bandId) // latest reading, over the WebSocket
    const { detail, error, startSession, updatePatient, stopSession } = usePatientDetail(bandId)
    const [form, setForm] = useState<"start" | "edit" | null>(null) // which form is open, if any
    const [stopError, setStopError] = useState<string | null>(null)

    // Ticks every second so "updated 2 s ago" and the chart's time axis keep moving.
    const [now, setNow] = useState(() => Date.now() / 1000)
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now() / 1000), 1000)
        return () => clearInterval(timer)
    }, [])

    // Chart points: the database's last 10 minutes up to where live readings take over, then the live ones.
    const recent = live?.recentHr ?? []
    const liveFrom = recent[0]?.ts ?? Infinity
    const points: Point[] = [
        ...(detail?.history ?? []).flatMap((p) =>
            p.hr != null && p.ts < liveFrom && p.ts >= now - HISTORY_S ? [{ ts: p.ts, hr: p.hr }] : []),
        ...recent,
    ]

    useEffect(() => { window.scrollTo(0, 0) }, [bandId])

    const session = detail?.session
    const limits = detail?.limits
    const checkedIn = session?.created_at ? new Date(session.created_at) : null
    const sinceUpdate = live ? Math.max(0, Math.round(now - live.updatedAt)) : null

    const stop = async () => {
        if (!window.confirm(`Stop ${session?.patient_name}'s session? The band is cleared for the next patient.`)) return
        setStopError(null)
        try {
            await stopSession()
        } catch (e) {
            setStopError((e as Error).message)
        }
    }

    return (
        <div className="min-h-screen bg-dashboard-background px-4 py-7 sm:px-10">
            <div className="mx-auto flex max-w-6xl flex-col gap-5">
                <div className="flex items-center justify-between">
                    <a href="#/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                        <ChevronLeft className="size-4" /> All patients
                    </a>
                    <span className="flex items-center gap-2 text-muted-foreground">
                        <span className={`size-2 rounded-full ${sinceUpdate !== null && sinceUpdate < 10 ? "bg-green-500" : "bg-muted-foreground/40"}`} />
                        {sinceUpdate === null ? "Waiting for readings" : `Live · updated ${sinceUpdate} s ago`}
                    </span>
                </div>

                {error && (
                    <Card className="px-5 py-4 text-sm text-destructive">Couldn't load this patient: {error}</Card>
                )}

                {/* Who the patient is, and starting / editing / stopping their session */}
                {form ? (
                    <Card className="gap-4 px-6 py-6">
                        <h2 className="text-base font-semibold">
                            {form === "start" ? `Start a session on ${bandId}` : `Edit ${session?.patient_name}`}
                        </h2>
                        <PatientForm
                            initial={form === "edit" ? session ?? null : null}
                            nurses={detail?.nurses ?? []}
                            withComplaint={form === "start"}
                            submitLabel={form === "start" ? "Start Session" : "Save"}
                            onSubmit={async (fields) => {
                                await (form === "start" ? startSession(fields) : updatePatient(fields))
                                setForm(null)
                            }}
                            onCancel={() => setForm(null)}
                        />
                    </Card>
                ) : !session ? (
                    <Card className="flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-3">
                                <h1 className="font-heading text-3xl font-semibold">{bandId}</h1>
                                <Badge variant="secondary">No patient</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                {detail ? "This band is free. Start a session when it's on a patient." : "Loading…"}
                            </p>
                        </div>
                        <Button size="lg" disabled={!detail} onClick={() => setForm("start")}>
                            <Play /> Start Session
                        </Button>
                    </Card>
                ) : (
                    <Card className={`flex-col gap-5 px-6 py-6 ${live?.status === "Critical" ? "alarm-glow" : ""}`}>
                        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-3">
                                    <h1 className="font-heading text-3xl font-semibold">{session.patient_name}</h1>
                                    {live && <Indicators state={live.status} />}
                                </div>
                                <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
                                    <span>Age <b className="text-foreground">{session.patient_age ?? "—"}</b></span>·
                                    <span>Sex <b className="text-foreground">{session.patient_sex ?? "—"}</b></span>·
                                    <span>MRN <b className="text-foreground">{session.patient_mrn ?? "—"}</b></span>·
                                    <span>CTAS <b className="text-foreground">{session.patient_ctas ?? "—"}</b></span>
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="lg" disabled={!session.id} onClick={() => setForm("edit")}>
                                    <Pencil /> Edit
                                </Button>
                                <Button variant="destructive" size="lg" onClick={stop}>
                                    <Square /> Stop Session
                                </Button>
                            </div>
                        </div>
                        {stopError && <p className="text-sm text-destructive">Couldn't stop the session: {stopError}</p>}
                        <dl className="flex flex-wrap gap-y-3 border-t pt-4 md:divide-x">
                            <div className="flex flex-col gap-1 pr-6">
                                <dt className={LABEL}>Band</dt>
                                <dd className="text-sm font-semibold">{bandId}</dd>
                            </div>
                            <div className="flex flex-col gap-1 pr-6 md:pl-6">
                                <dt className={LABEL}>Checked in</dt>
                                <dd className="text-sm font-semibold">
                                    {checkedIn ? `${clock(checkedIn)} · ${ago(now - checkedIn.getTime() / 1000)}` : "—"}
                                </dd>
                            </div>
                            <div className="flex flex-col gap-1 md:pl-6">
                                <dt className={LABEL}>Assigned nurse</dt>
                                <dd className="text-sm font-semibold">{detail?.nurse ?? "Unassigned"}</dd>
                            </div>
                        </dl>
                    </Card>
                )}

                {/* Live vitals */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    <VitalCard
                        title="Heart rate"
                        badge={live && limits && <RangeBadge ok={live.heartRate >= limits.hr_low && live.heartRate <= limits.hr_high} />}
                        value={live?.heartRate ?? "—"}
                        valueClass="text-primary"
                        unit="bpm"
                        note={limits ? `Alarm below ${limits.hr_low} or above ${limits.hr_high} bpm` : ""}
                    />
                    <VitalCard
                        title={<>SpO<sub>2</sub></>}
                        badge={live && limits && <RangeBadge ok={live.o2Sat >= limits.spo2_low} />}
                        value={live?.o2Sat ?? "—"}
                        unit="%"
                        note={limits ? `Alarm below ${limits.spo2_low} %` : ""}
                    />
                    <VitalCard
                        title="Temperature"
                        badge={<Badge variant="secondary">Rev 2</Badge>}
                        value="—"
                        valueClass="text-muted-foreground/50"
                        unit="°F"
                        note="Temperature sensor arrives in a later hardware revision"
                    />
                </div>

                {/* Heart rate history and notes */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    <Card className="gap-3 px-5 py-5 md:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <h2 className="text-base font-semibold">Heart rate</h2>
                                <p className="text-muted-foreground">Last 10 minutes</p>
                            </div>
                            {limits && (
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span className="w-4 border-t-2 border-dashed border-destructive" />
                                    Alarm limits {limits.hr_low} / {limits.hr_high} bpm
                                </span>
                            )}
                        </div>
                        {limits && <HeartRateChart points={points} now={now} windowS={HISTORY_S} low={limits.hr_low} high={limits.hr_high} />}
                    </Card>
                    <DescriptionCard
                        notes={{ chief_complaint: session?.chief_complaint ?? "", triage_notes: session?.triage_notes ?? "" }}
                        editedBy={detail?.notes_updated_by ?? null}
                        editedAt={session?.notes_updated_at}
                        canEdit={Boolean(session?.id)}
                        onSave={updatePatient}
                    />
                </div>

                <EcgCard />
            </div>
        </div>
    )
}

export default PatientDetail
