import { Area, AreaChart, CartesianGrid, ReferenceDot, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts'

export interface Point {
    ts: number // unix seconds
    hr: number
}

interface Props {
    points: Point[]
    now: number        // unix seconds; the right edge of the chart
    windowS: number    // how far back the chart goes
    low: number        // alarm limits
    high: number
}

const TICK = { fontSize: 11, fill: 'var(--muted-foreground)' }

function HeartRateChart({ points, now, windowS, low, high }: Props) {
    // Two-minute ticks from -10 min to Now.
    const ticks = Array.from({ length: windowS / 120 + 1 }, (_, i) => now - windowS + i * 120)
    const label = (ts: number) => (Math.round((now - ts) / 60) === 0 ? 'Now' : `−${Math.round((now - ts) / 60)} min`)

    // Keep both alarm lines and every reading on screen, in steps of 20.
    const values = points.map((p) => p.hr)
    const yMin = Math.floor((Math.min(low, ...values) - 10) / 20) * 20
    const yMax = Math.ceil((Math.max(high, ...values) + 10) / 20) * 20
    const last = points[points.length - 1]

    return (
        <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="ts" type="number" domain={[now - windowS, now]} ticks={ticks} tickFormatter={label}
                       tick={TICK} axisLine={false} tickLine={false} allowDataOverflow />
                <YAxis domain={[yMin, yMax]} tickCount={(yMax - yMin) / 20 + 1} tick={TICK} axisLine={false} tickLine={false} />
                <ReferenceLine y={high} stroke="var(--destructive)" strokeDasharray="5 4" />
                <ReferenceLine y={low} stroke="var(--destructive)" strokeDasharray="5 4" />
                <Area dataKey="hr" type="monotone" stroke="var(--primary)" strokeWidth={2}
                      fill="var(--primary)" fillOpacity={0.08} isAnimationActive={false} />
                {last && <ReferenceDot x={last.ts} y={last.hr} r={4} fill="var(--primary)" stroke="var(--card)" strokeWidth={2} />}
            </AreaChart>
        </ResponsiveContainer>
    )
}

export default HeartRateChart
