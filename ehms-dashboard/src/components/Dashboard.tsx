import { useEffect, useState } from 'react'
import PatientCard from './PatientCard'
import Header from './Header'
import usePatients from '../hooks/usePatients'
import { API_URL } from '../lib/api'
import { duration } from '@/lib/format'

const OFFLINE_S = 15 // a band that's been silent this long counts as disconnected (bands send every 1-2 s)

// Forgets a disconnected band's card on the backend and ends any session on it; every open dashboard
// then drops it. If the band reconnects, its next reading brings the card back as a free band.
function removeBand(bandId: string, patientName: string | null) {
    if (patientName && !window.confirm(`Remove ${bandId}? This also ends ${patientName}'s session.`)) return
    fetch(`${API_URL}/bands/${encodeURIComponent(bandId)}`, { method: 'DELETE' })
        .catch((e) => console.error(`couldn't remove ${bandId}:`, e))
}

function Dashboard(){

    const patients = usePatients()

    // Ticks every 5 s so a card notices when its band goes quiet.
    const [now, setNow] = useState(() => Date.now() / 1000)
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now() / 1000), 5000)
        return () => clearInterval(timer)
    }, [])

    return(
        <div className="flex flex-col px-10 py-7 gap-7 bg-dashboard-background">
            <Header patients={patients} />
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {patients.map((patient) => {
                    const silentFor = now - patient.updatedAt
                    return (
                    <a key={patient.id} href={`#/patient/${encodeURIComponent(patient.id)}`}
                       className={`grid max-w-sm rounded-lg transition-shadow hover:shadow-md ${patient.status === "Critical" ? "alarm-glow" : ""}`}>
                    <PatientCard
                    name={patient.name}
                    sex={patient.sex}
                    age={patient.age}
                    heartRate={patient.heartRate}
                    o2Sat={patient.o2Sat}
                    temp={patient.temp}
                    ecg={patient.ecg}
                    status={patient.status}
                    offlineFor={silentFor < OFFLINE_S ? undefined
                        : silentFor < 60 ? `${Math.round(silentFor)} s` : duration(silentFor)}
                    onRemove={() => removeBand(patient.id, patient.name !== patient.id ? patient.name : null)}
                    />
                    </a>
                    )
                })}
            </div>
        </div>

    )
}

export default Dashboard
