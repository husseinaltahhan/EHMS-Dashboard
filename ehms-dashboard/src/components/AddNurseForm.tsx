import { useState } from 'react'
import { Card } from './ui/card'
import { Button } from './ui/button'
import type { NewNurse } from '../hooks/useNurses'

const LABEL = "text-[0.625rem] font-medium tracking-wider text-muted-foreground uppercase"
const FIELD = "h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30"

interface Props {
    onSubmit: (nurse: NewNurse) => Promise<void>
    onCancel: () => void
}

function AddNurseForm({ onSubmit, onCancel }: Props) {
    const [name, setName] = useState("")
    const [badge, setBadge] = useState("")
    const [capacity, setCapacity] = useState("4")
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const submit = async (e: React.FormEvent) => {
        e.preventDefault() // stop the browser reloading the page
        setSaving(true)
        setError(null)
        try {
            await onSubmit({ name: name.trim(), badge_number: badge.trim() || null, capacity: Number(capacity) })
        } catch (err) {
            setError((err as Error).message)
            setSaving(false)
        }
    }

    return (
        <Card className="gap-4 px-5 py-5">
            <h2 className="text-base font-semibold">Add a nurse</h2>
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <label className="col-span-2 flex flex-col gap-1.5">
                        <span className={LABEL}>Name *</span>
                        <input className={FIELD} required autoFocus value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className={LABEL}>Badge number</span>
                        <input className={FIELD} value={badge} placeholder="N1011" onChange={(e) => setBadge(e.target.value)} />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className={LABEL}>Patient capacity</span>
                        <input className={FIELD} type="number" min={1} max={20} required value={capacity}
                               onChange={(e) => setCapacity(e.target.value)} />
                    </label>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>Cancel</Button>
                    <Button type="submit" disabled={saving}>{saving ? "Adding…" : "Add nurse"}</Button>
                </div>
            </form>
        </Card>
    )
}

export default AddNurseForm
