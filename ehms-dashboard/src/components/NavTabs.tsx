import { cn } from '@/lib/utils'

// Add a tab here (and a page for it in App.tsx) to grow the navigation.
const TABS = [
    { label: 'Waitroom Monitoring', href: '#/' },
    { label: 'Active Nurses', href: '#/nurses' },
]

interface Props {
    current: string // href of the open tab
}

function NavTabs({ current }: Props) {
    return (
        <nav className="flex gap-8 px-10 pt-6 text-sm">
            {TABS.map((tab) => (
                <a key={tab.href} href={tab.href}
                   className={cn("border-b-2 pb-1",
                       tab.href === current
                           ? "border-foreground text-foreground"
                           : "border-transparent text-muted-foreground hover:text-foreground")}>
                    {tab.label}
                </a>
            ))}
        </nav>
    )
}

export default NavTabs
