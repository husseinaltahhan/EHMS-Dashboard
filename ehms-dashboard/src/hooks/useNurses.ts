import { useCallback, useEffect, useState } from 'react'
import { API_URL } from '../lib/api'

const REFRESH_MS = 15_000 // assignments change rarely, so checking every 15 s is plenty

// Shape of GET /nurses in EHMS-Backend/main.py
export interface NursePatient {
    band_id: string
    name: string
    age: number | null
    sex: string | null
    ctas: number | null
    checked_in: string
}

export interface Nurse {
    id: number
    name: string
    badge_number: string | null
    capacity: number
    on_shift: boolean
    shift_start: string | null // "07:00:00"
    role: string | null
    patients: NursePatient[]
}

export interface NewNurse {
    name: string
    badge_number: string | null
    capacity: number
}

export interface NursesData {
    nurses: Nurse[]
    unassigned: NursePatient[]
}

// Sends a change to the backend; throws the backend's error message if it fails.
async function send(path: string, method: string, body?: object) {
    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(typeof err?.detail === 'string' ? err.detail : `Request failed (${res.status})`)
    }
}

// All nurses and who they're looking after, re-fetched from the backend every REFRESH_MS,
// plus the actions on the Nurses page. Each action reloads the list once it's done.
function useNurses() {
    const [data, setData] = useState<NursesData | null>(null)
    const [error, setError] = useState<string | null>(null)

    const load = useCallback(() => fetch(`${API_URL}/nurses`)
        .then((res) => {
            if (!res.ok) throw new Error(`Request failed (${res.status})`)
            return res.json()
        })
        .then((d: NursesData) => { setData(d); setError(null) })
        .catch((e: Error) => setError(e.message)), [])

    useEffect(() => {
        load()
        const timer = setInterval(load, REFRESH_MS)
        return () => clearInterval(timer)
    }, [load])

    const addNurse = useCallback(async (nurse: NewNurse) => {
        await send('/nurses', 'POST', nurse)
        await load()
    }, [load])

    const setOnShift = useCallback(async (id: number, onShift: boolean) => {
        await send(`/nurses/${id}/shift`, 'PUT', { on_shift: onShift })
        await load()
    }, [load])

    const removeNurse = useCallback(async (id: number) => {
        await send(`/nurses/${id}`, 'DELETE')
        await load()
    }, [load])

    return { data, error, addNurse, setOnShift, removeNurse }
}

export default useNurses
