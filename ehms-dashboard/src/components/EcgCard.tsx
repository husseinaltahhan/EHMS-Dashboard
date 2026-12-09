import { Card } from './ui/card'
import { Badge } from './ui/badge'

// One heartbeat drawn every 200 units: P wave, QRS spike, T wave. Decorative only, until the Rev 2 band sends real ECG.
const BEAT = "l30 0 q10 -16 20 0 l15 0 l5 6 l8 -52 l8 64 l6 -18 l20 0 q16 -22 32 0 l56 0"
const PATH = "M0 60 " + Array(6).fill(BEAT).join(" ")

function EcgCard() {
    return (
        <Card className="gap-4 px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold">ECG</h2>
                    <Badge variant="secondary">Rev 2</Badge>
                </div>
                <p className="text-muted-foreground">The ECG front end is not populated on Revision 1 boards</p>
            </div>
            <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-md bg-muted/50">
                <svg className="absolute inset-0 h-full w-full text-destructive/25" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden>
                    <path d={PATH} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="relative rounded-full border bg-card px-3 py-1 text-muted-foreground">
                    Waveform will appear here once the Rev 2 band reports ECG
                </span>
            </div>
        </Card>
    )
}

export default EcgCard
