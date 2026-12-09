import { Moon, Trash2 } from 'lucide-react'
import { Card } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import Indicators from './Indicators'
import { cn } from '@/lib/utils'
import { duration, initials } from '@/lib/format'
import type { Nurse, NursePatient } from '../hooks/useNurses'
import type { State } from '../types'

const ROW_COLORS: Record<State, string> = {
    Critical: "bg-red-50 ring-red-200 dark:bg-red-950/40 dark:ring-red-900",
    Unstable: "bg-amber-50 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900",
    Stable: "bg-muted/50 ring-border",
}

interface RowProps {
    patient: NursePatient
    status: State | undefined // undefined = no live reading from the band yet
    now: number
}

function PatientRow({ patient, status, now }: RowProps) {
    const details = [patient.age, patient.sex, patient.band_id, patient.ctas && `CTAS ${patient.ctas}`]
        .filter((d) => d != null && d !== "").join(" · ")
    const waited = now - new Date(patient.checked_in).getTime() / 1000

    return (
        <a href={`#/patient/${patient.band_id}`}
           className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 ring-1 hover:brightness-95", ROW_COLORS[status ?? "Stable"])}>
            <span className="w-20 shrink-0">
                {status ? <Indicators state={status} /> : <Badge variant="secondary">No data</Badge>}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{patient.name}</span>
                <span className="truncate text-muted-foreground">{details}</span>
            </span>
            <span className="shrink-0 text-muted-foreground">{duration(waited)}</span>
        </a>
    )
}

interface Props {
    nurse: Nurse
    statusOf: (bandId: string) => State | undefined
    now: number
    onOffShift: () => void
    onRemove: () => void
}

function NurseCard({ nurse, statusOf, now, onOffShift, onRemove }: Props) {
    const count = nurse.patients.length
    const full = count >= nurse.capacity
    const openSlots = Math.max(0, nurse.capacity - count)
    const subtitle = [nurse.badge_number, nurse.shift_start && `on shift since ${nurse.shift_start.slice(0, 5)}`]
        .filter(Boolean).join(" · ")

    return (
        <Card className="gap-4 px-5 py-5">
            <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {initials(nurse.name)}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{nurse.name}</span>
                        {nurse.role && <Badge variant="secondary">{nurse.role}</Badge>}
                    </div>
                    <span className="text-muted-foreground">{subtitle}</span>
                </div>
                {full
                    ? <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">Full</Badge>
                    : <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">Available</Badge>}
            </div>

            {/* Capacity: one segment per patient slot */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between">
                    <span className="font-medium">{count} of {nurse.capacity} patients</span>
                    <span className="text-muted-foreground">{openSlots ? `${openSlots} open slots` : "No open slots"}</span>
                </div>
                <div className="flex gap-1">
                    {Array.from({ length: nurse.capacity }, (_, i) => (
                        <span key={i} className={cn("h-1.5 flex-1 rounded-full",
                            i >= count ? "bg-muted" : full ? "bg-amber-400" : "bg-primary")} />
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                {nurse.patients.map((p) => (
                    <PatientRow key={p.band_id} patient={p} status={statusOf(p.band_id)} now={now} />
                ))}
                {count === 0 && (
                    <p className="rounded-md border border-dashed px-3 py-4 text-center text-muted-foreground">
                        No patients yet. Next in line for a new patient.
                    </p>
                )}
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
                <Button variant="ghost" onClick={onOffShift}><Moon /> Go off shift</Button>
                <Button variant="destructive" onClick={onRemove}><Trash2 /> Remove</Button>
            </div>
        </Card>
    )
}

export default NurseCard
