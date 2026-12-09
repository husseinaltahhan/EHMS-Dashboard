import { useCallback, useEffect, useState } from 'react'
import { API_URL } from '../lib/api'

// The patient fields a nurse can fill in (POST /patients/{band_id}/session and PUT /patients/{band_id})
export interface PatientFields {
    patient_name: string
    patient_age: number | null
    patient_sex: string | null
    patient_mrn: number | null
    patient_ctas: number | null
    nurse_id: number | null
    chief_complaint?: string | null
    triage_notes?: string | null
}

// Shape of GET /patients/{band_id} in EHMS-Backend/main.py
export interface PatientDetail {
    session: (PatientFields & {
        id: number | null
        created_at?: string
        notes_updated_at?: string | null
    }) | null // null = nobody on this band yet
    nurse: string | null
    notes_updated_by: string | null
    nurses: { id: number, name: string }[]
    limits: { hr_low: number, hr_high: number, spo2_low: number }
    history: { ts: number, hr: number | null, spo2: number | null }[]
}

export interface Notes {
    chief_complaint: string
    triage_notes: string
}

async function request(path: string, method = 'GET', body?: object): Promise<PatientDetail> {
    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) {
        const err = await res.json().catch(() => null)
        // FastAPI sends a string for our own errors and a list for invalid fields (e.g. CTAS 7).
        const detail = typeof err?.detail === 'string' ? err.detail : err?.detail?.[0]?.msg
        throw new Error(detail ?? `Request failed (${res.status})`)
    }
    return res.json()
}

// The non-live parts of a band's page (session details, notes, recent history), fetched from the backend,
// plus the actions on that page. Each action returns the page's new state, so the page updates straight away.
// App gives each patient's page its own key, so this starts empty whenever the patient changes.
function usePatientDetail(bandId: string) {
    const [detail, setDetail] = useState<PatientDetail | null>(null)
    const [error, setError] = useState<string | null>(null)
    const path = `/patients/${encodeURIComponent(bandId)}`

    useEffect(() => {
        let cancelled = false // ignore the answer if the user has already left the page
        request(path)
            .then((d) => { if (!cancelled) setDetail(d) })
            .catch((e: Error) => { if (!cancelled) setError(e.message) })
        return () => { cancelled = true }
    }, [path])

    const startSession = useCallback(async (fields: PatientFields) => {
        setDetail(await request(`${path}/session`, 'POST', fields))
    }, [path])

    const updatePatient = useCallback(async (fields: Partial<PatientFields>) => {
        setDetail(await request(path, 'PUT', fields))
    }, [path])

    const stopSession = useCallback(async () => {
        setDetail(await request(`${path}/session`, 'DELETE'))
    }, [path])

    return { detail, error, startSession, updatePatient, stopSession }
}

export default usePatientDetail
