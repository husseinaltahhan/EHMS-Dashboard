import { useEffect, useState } from 'react'
import { Clock, Plus, X } from 'lucide-react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import NurseCard from './NurseCard'
import AddNurseForm from './AddNurseForm'
import { duration, initials } from '@/lib/format'
import useNurses, { type Nurse } from '../hooks/useNurses'
import usePatients from '../hooks/usePatients'

interface TileProps {
    label: string
    value: string
    color: string // badge colours
}

function SummaryTile({ label, value, color }: TileProps) {
    return (
        <div className="flex h-12 items-center gap-4 rounded-sm bg-background px-4 ring-1 ring-foreground/10">
            <span className="text-sm">{label}</span>
            <Badge className={color}>{value}</Badge>
        </div>
    )
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

function NursesPage() {
    const { data, error, addNurse, setOnShift, removeNurse } = useNurses()
    const [adding, setAdding] = useState(false)          // is the "Add a nurse" form open
    const [actionError, setActionError] = useState<string | null>(null)

    // Runs a button's action, showing its error at the top of the page if it fails.
    const run = async (action: () => Promise<void>) => {
        setActionError(null)
        try {
            await action()
        } catch (e) {
            setActionError((e as Error).message)
        }
    }
    const goOffShift = (nurse: Nurse) => {
        const n = nurse.patients.length
        if (n && !window.confirm(`${nurse.name}'s ${plural(n, "patient")} will go back to the waiting list. Continue?`)) return
        run(() => setOnShift(nurse.id, false))
    }
    const remove = (nurse: Nurse) => {
        if (!window.confirm(`Remove ${nurse.name}? This can't be undone.`)) return
        run(() => removeNurse(nurse.id))
    }
    const patients = usePatients() // live status for each patient, over the WebSocket
    const statusOf = (bandId: string) => patients.find((p) => p.id === bandId)?.status

    // Ticks every 30 s so "waiting 41 min" keeps counting up.
    const [now, setNow] = useState(() => Date.now() / 1000)
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now() / 1000), 30_000)
        return () => clearInterval(timer)
    }, [])

    const nurses = data?.nurses ?? []
    const unassigned = data?.unassigned ?? []
    const onShift = nurses.filter((n) => n.on_shift)
    const offShift = nurses.filter((n) => !n.on_shift)
    const assigned = onShift.reduce((sum, n) => sum + n.patients.length, 0)
    const slots = onShift.reduce((sum, n) => sum + n.capacity, 0)
    const atCapacity = onShift.filter((n) => n.patients.length >= n.capacity).length

    return (
        <div className="flex flex-col gap-6 px-10 py-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="font-heading text-2xl font-semibold">Active Nurses</h1>
                    <p className="text-sm text-muted-foreground">Who is on shift and which waiting-room patients each nurse is responsible for</p>
                </div>
                {!adding && <Button size="lg" onClick={() => setAdding(true)}><Plus /> Add nurse</Button>}
            </div>

            {error && <p className="text-sm text-destructive">Couldn't load nurses: {error}</p>}
            {actionError && <p className="text-sm text-destructive">{actionError}</p>}

            {adding && (
                <AddNurseForm
                    onSubmit={async (nurse) => { await addNurse(nurse); setAdding(false) }}
                    onCancel={() => setAdding(false)}
                />
            )}

            <div className="flex flex-wrap gap-4">
                <SummaryTile label="On shift" value={plural(onShift.length, "nurse")}
                             color="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" />
                <SummaryTile label="Patients assigned" value={`${assigned} of ${slots} slots`}
                             color="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" />
                <SummaryTile label="At capacity" value={plural(atCapacity, "nurse")}
                             color="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300" />
                <SummaryTile label="Unassigned" value={plural(unassigned.length, "patient")}
                             color="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" />
            </div>

            {unassigned.length > 0 && (
                <div className="flex gap-3 rounded-lg bg-amber-50 px-5 py-4 text-xs text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900">
                    <Clock className="mt-0.5 size-5 shrink-0" />
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-semibold">
                            {plural(unassigned.length, "patient")} {unassigned.length === 1 ? "is" : "are"} waiting for a nurse
                        </p>
                        {unassigned.map((p) => (
                            <a key={p.band_id} href={`#/patient/${p.band_id}`} className="opacity-80 hover:underline">
                                {p.band_id} · {p.name} · checked in {duration(now - new Date(p.checked_in).getTime() / 1000)} ago
                            </a>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
                {onShift.map((nurse) => (
                    <NurseCard key={nurse.id} nurse={nurse} statusOf={statusOf} now={now}
                               onOffShift={() => goOffShift(nurse)} onRemove={() => remove(nurse)} />
                ))}
            </div>

            {offShift.length > 0 && (
                <div className="flex flex-col gap-3">
                    <p className="text-sm font-semibold">Off shift <span className="font-normal text-muted-foreground">Not assigned new patients</span></p>
                    <div className="flex flex-wrap gap-3">
                        {offShift.map((nurse) => (
                            <span key={nurse.id} className="flex items-center gap-2 rounded-full bg-background py-1 pr-4 pl-1 ring-1 ring-foreground/10">
                                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[0.625rem] font-medium">
                                    {initials(nurse.name)}
                                </span>
                                <span className="text-sm">{nurse.name}</span>
                                <span className="text-muted-foreground">{nurse.badge_number}</span>
                                <Button variant="outline" size="sm" onClick={() => run(() => setOnShift(nurse.id, true))}>
                                    Put on shift
                                </Button>
                                <Button variant="ghost" size="icon-sm" aria-label={`Remove ${nurse.name}`} onClick={() => remove(nurse)}>
                                    <X />
                                </Button>
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default NursesPage
