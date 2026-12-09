import { type KeyboardEvent, type ReactNode, createContext, useContext, useCallback, useRef, useLayoutEffect, useState } from 'react'
import clsx from 'clsx'
import styles from './tabs.module.scss'

/* ─── Context ─── */
interface TabsContextValue {
    value: string
    onChange: (value: string) => void
}
const TabsCtx = createContext<TabsContextValue | null>(null)

/* ─── Tabs (root) ─── */
export interface TabsProps {
    /** Currently active tab value */
    value: string
    /** Called when the user clicks a tab */
    onChange: (value: string) => void
    children: ReactNode
    className?: string
}

export function Tabs({ value, onChange, children, className }: TabsProps) {
    return (
        <TabsCtx.Provider value={{ value, onChange }}>
            <div className={clsx(styles.tabs, className)}>{children}</div>
        </TabsCtx.Provider>
    )
}

/* ─── TabList ─── */
export interface TabListProps {
    children: ReactNode
    className?: string
}

function getTabs(list: HTMLElement): HTMLButtonElement[] {
    return Array.from(list.querySelectorAll<HTMLButtonElement>('button[role="tab"]')).filter(tab => tab.closest('[role="tablist"]') === list)
}

function revealTab(list: HTMLElement, tab: HTMLElement) {
    if (list.scrollWidth <= list.clientWidth) return

    const listStart = list.getBoundingClientRect().left + list.clientLeft
    const listEnd = listStart + list.clientWidth
    const { left, right } = tab.getBoundingClientRect()
    if (left < listStart) list.scrollBy({ left: left - listStart })
    else if (right > listEnd) list.scrollBy({ left: right - listEnd })
}

export function TabList({ children, className }: TabListProps) {
    const value = useContext(TabsCtx)?.value
    const listRef = useRef<HTMLDivElement>(null)
    const previousTab = useRef<HTMLButtonElement | null>(null)
    const [indicator, setIndicator] = useState({ left: 0, width: 0, animate: false })

    useLayoutEffect(() => {
        const list = listRef.current
        if (!list) return

        const tabs = getTabs(list)
        const active = tabs.find(tab => tab.dataset.tabValue === value)
        const hasChanged = previousTab.current !== active
        const animate = hasChanged && previousTab.current !== null
        previousTab.current = active ?? null
        if (!active) {
            setIndicator(current => (current.width ? { left: 0, width: 0, animate: false } : current))
            return
        }

        const updateIndicator = (animate: boolean) => {
            const tabRect = active.getBoundingClientRect()
            const left = tabRect.left - list.getBoundingClientRect().left - list.clientLeft + list.scrollLeft
            const width = tabRect.width
            setIndicator(current => (current.left === left && current.width === width ? current : { left, width, animate }))
        }

        if (hasChanged) revealTab(list, active)
        updateIndicator(animate)

        const observer = new ResizeObserver(() => updateIndicator(false))
        observer.observe(list)
        tabs.forEach(tab => observer.observe(tab))
        return () => observer.disconnect()
    }, [value, children])

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return

        const list = event.currentTarget
        const tabs = getTabs(list).filter(tab => !tab.disabled)
        const index = tabs.findIndex(tab => tab === event.target)
        if (index < 0) return

        const forward = getComputedStyle(list).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        const step = event.key === forward ? 1 : -1
        const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + step + tabs.length) % tabs.length
        const next = tabs[nextIndex]

        event.preventDefault()
        revealTab(list, next)
        next.focus({ preventScroll: true })
        if (next !== tabs[index]) next.click()
    }

    return (
        <div ref={listRef} className={clsx(styles.tabList, className)} role="tablist" onKeyDown={handleKeyDown}>
            <div
                className={clsx(styles.tabIndicator, indicator.animate && styles.tabIndicatorAnimated)}
                aria-hidden="true"
                style={{
                    transform: `translateX(${indicator.left}px)`,
                    width: Math.max(indicator.width, 0),
                    opacity: indicator.width > 0 ? 1 : 0,
                }}
            />
            {children}
        </div>
    )
}

/* ─── Tab ─── */
export interface TabProps {
    /** Unique value that matches Tabs.value */
    value: string
    children: ReactNode
    disabled?: boolean
    className?: string
}

export function Tab({ value, children, disabled, className }: TabProps) {
    const ctx = useContext(TabsCtx)
    const isActive = ctx?.value === value

    const handleClick = useCallback(() => {
        if (!disabled && ctx) ctx.onChange(value)
    }, [ctx, value, disabled])

    return (
        <button
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            data-tab-value={value}
            className={clsx(styles.tab, isActive && styles.tabActive, disabled && styles.tabDisabled, className)}
            onClick={handleClick}
            disabled={disabled}
        >
            {children}
        </button>
    )
}

/* ─── TabPanel ─── */
export interface TabPanelProps {
    /** Matches the Tab value */
    value: string
    children: ReactNode
    className?: string
}

export function TabPanel({ value, children, className }: TabPanelProps) {
    const ctx = useContext(TabsCtx)
    if (ctx?.value !== value) return null
    return (
        <div role="tabpanel" className={clsx(styles.tabPanel, className)}>
            {children}
        </div>
    )
}
