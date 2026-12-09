import { useState } from 'react'
import { Button } from './ui/button'
import type { PatientFields } from '../hooks/usePatientDetail'

const LABEL = "text-[0.625rem] font-medium tracking-wider text-muted-foreground uppercase"
const FIELD = "h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30"

interface Props {
    initial: PatientFields | null           // null = empty form, for a new session
    nurses: { id: number, name: string }[]
    withComplaint: boolean                  // a new session also asks why they came in
    submitLabel: string
    onSubmit: (fields: PatientFields) => Promise<void>
    onCancel: () => void
}

// Inputs hold text, so blank boxes become null and numbers are converted on submit.
const text = (value: string | number | null | undefined) => value == null ? "" : String(value)
const numberOrNull = (value: string) => value.trim() === "" ? null : Number(value)

function PatientForm({ initial, nurses, withComplaint, submitLabel, onSubmit, onCancel }: Props) {
    const [form, setForm] = useState({
        name: text(initial?.patient_name),
        age: text(initial?.patient_age),
        sex: text(initial?.patient_sex),
        mrn: text(initial?.patient_mrn),
        ctas: text(initial?.patient_ctas),
        nurse: text(initial?.nurse_id),
        complaint: "",
    })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const set = (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [field]: e.target.value })

    const submit = async (e: React.FormEvent) => {
        e.preventDefault() // stop the browser reloading the page
        setSaving(true)
        setError(null)
        try {
            await onSubmit({
                patient_name: form.name.trim(),
                patient_age: numberOrNull(form.age),
                patient_sex: form.sex || null,
                patient_mrn: numberOrNull(form.mrn),
                patient_ctas: numberOrNull(form.ctas),
                nurse_id: numberOrNull(form.nurse),
                ...(withComplaint && form.complaint.trim() ? { chief_complaint: form.complaint.trim() } : {}),
            })
        } catch (err) {
            setError((err as Error).message)
            setSaving(false)
        }
    }

    return (
        <form onSubmit={submit} className="flex w-full flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
                <label className="col-span-2 flex flex-col gap-1.5">
                    <span className={LABEL}>Name *</span>
                    <input className={FIELD} required autoFocus value={form.name} onChange={set("name")} />
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className={LABEL}>Age</span>
                    <input className={FIELD} type="number" min={0} max={130} value={form.age} onChange={set("age")} />
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className={LABEL}>Sex</span>
                    <select className={FIELD} value={form.sex} onChange={set("sex")}>
                        <option value="">—</option>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                    </select>
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className={LABEL}>MRN</span>
                    <input className={FIELD} type="number" min={0} value={form.mrn} onChange={set("mrn")} />
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className={LABEL}>CTAS</span>
                    <select className={FIELD} value={form.ctas} onChange={set("ctas")}>
                        <option value="">—</option>
                        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                </label>
                <label className="col-span-2 flex flex-col gap-1.5">
                    <span className={LABEL}>Assigned nurse</span>
                    <select className={FIELD} value={form.nurse} onChange={set("nurse")}>
                        <option value="">Unassigned</option>
                        {nurses.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
                    </select>
                </label>
                {withComplaint && (
                    <label className="col-span-2 flex flex-col gap-1.5 md:col-span-4">
                        <span className={LABEL}>Chief complaint</span>
                        <input className={FIELD} value={form.complaint} onChange={set("complaint")} />
                    </label>
                )}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</Button>
            </div>
        </form>
    )
}

export default PatientForm
