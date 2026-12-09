// "41 min", "1 h 05 min"
export function duration(seconds: number) {
    const minutes = Math.max(0, Math.floor(seconds / 60))
    if (minutes < 60) return `${minutes} min`
    return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`
}

// "Priya Nair" -> "PN"
export function initials(name: string) {
    return name.split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase()
}
