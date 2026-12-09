import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Card } from './ui/card'
import { Button } from './ui/button'
import type { Notes } from '../hooks/usePatientDetail'

interface Props {
    notes: Notes
    editedBy: string | null
    editedAt: string | null | undefined
    canEdit: boolean
    onSave: (notes: Notes) => Promise<void>
}

const LABEL = "text-[0.625rem] font-medium tracking-wider text-muted-foreground uppercase"
const FIELD = "w-full resize-none rounded-md border border-input bg-background px-2.5 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30"

function DescriptionCard({ notes, editedBy, editedAt, canEdit, onSave }: Props) {
    const [draft, setDraft] = useState<Notes | null>(null) // null = not editing
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const save = async () => {
        if (!draft) return
        setSaving(true)
        setError(null)
        try {
            await onSave(draft)
            setDraft(null)
        } catch (e) {
            setError((e as Error).message)
        } finally {
            setSaving(false)
        }
    }

    const time = editedAt ? new Date(editedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : null
    const footer = !time ? "Not edited yet" : editedBy ? `Last edited by ${editedBy} at ${time}` : `Last edited at ${time}`

    return (
        <Card className="gap-5 px-5 py-5">
            <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Description</h2>
                {!draft && (
                    <Button variant="outline" disabled={!canEdit} onClick={() => setDraft(notes)}>
                        <Pencil /> Edit
                    </Button>
                )}
            </div>

            {draft ? (
                <div className="flex flex-1 flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                        <span className={LABEL}>Chief complaint</span>
                        <textarea className={FIELD} rows={3} value={draft.chief_complaint}
                                  onChange={(e) => setDraft({ ...draft, chief_complaint: e.target.value })} />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className={LABEL}>Triage notes</span>
                        <textarea className={FIELD} rows={4} value={draft.triage_notes}
                                  onChange={(e) => setDraft({ ...draft, triage_notes: e.target.value })} />
                    </label>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" disabled={saving} onClick={() => setDraft(null)}>Cancel</Button>
                        <Button disabled={saving} onClick={save}>{saving ? "Saving…" : "Save"}</Button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-1 flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <span className={LABEL}>Chief complaint</span>
                        <p className="text-sm whitespace-pre-wrap">{notes.chief_complaint || <span className="text-muted-foreground">Not recorded yet</span>}</p>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <span className={LABEL}>Triage notes</span>
                        <p className="text-sm whitespace-pre-wrap">{notes.triage_notes || <span className="text-muted-foreground">Not recorded yet</span>}</p>
                    </div>
                </div>
            )}

            <p className="border-t pt-3 text-muted-foreground">{footer}</p>
        </Card>
    )
}

export default DescriptionCard
