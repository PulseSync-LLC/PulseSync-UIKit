import React, { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useIsPresent, useReducedMotion } from 'framer-motion'
import styles from './dropdownSelect.module.scss'

type DropdownListProps = Pick<React.AriaAttributes, 'aria-label' | 'aria-labelledby'> & {
    id: string
    trigger: React.RefObject<HTMLButtonElement | null>
    activeId?: string
    keyboard: boolean
    onDismiss: () => void
    children: React.ReactNode
}

const gutter = 8
const gap = 6

export function DropdownList({ trigger, activeId, keyboard, onDismiss, children, ...attributes }: DropdownListProps) {
    const list = useRef<HTMLDivElement>(null)
    const initial = useRef(true)
    const present = useIsPresent()
    const reduced = useReducedMotion()

    useLayoutEffect(() => {
        const button = trigger.current
        const panel = list.current
        if (!button || !panel || !present) return

        const position = () => {
            const rect = button.getBoundingClientRect()
            const width = Math.min(rect.width, window.innerWidth - 2 * gutter)
            const below = window.innerHeight - rect.bottom - gap - gutter
            const above = rect.top - gap - gutter
            const style = panel.style
            style.width = width + 'px'
            style.left = Math.max(gutter, Math.min(rect.left, window.innerWidth - gutter - width)) + 'px'
            const up = below < Math.min(panel.scrollHeight + 2, 320) && above > below
            style.maxHeight = Math.min(320, Math.max(0, up ? above : below)) + 'px'
            style.top = up ? 'auto' : rect.bottom + gap + 'px'
            style.bottom = up ? window.innerHeight - rect.top + gap + 'px' : 'auto'
            style.transformOrigin = up ? 'center bottom' : 'center top'
        }

        function onScroll(event: Event) {
            if (event.target !== panel) position()
        }

        const onPointerDown = (event: PointerEvent) => {
            if (!panel.contains(event.target as Node) && !button.contains(event.target as Node)) onDismiss()
        }

        position()
        const observer = new ResizeObserver(position)
        observer.observe(button)
        observer.observe(panel)
        const visibility = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) onDismiss()
        })
        visibility.observe(button)
        window.addEventListener('resize', position)
        window.addEventListener('scroll', onScroll, true)
        document.addEventListener('pointerdown', onPointerDown, true)
        return () => {
            observer.disconnect()
            visibility.disconnect()
            window.removeEventListener('resize', position)
            window.removeEventListener('scroll', onScroll, true)
            document.removeEventListener('pointerdown', onPointerDown, true)
        }
    }, [trigger, present, onDismiss])

    useLayoutEffect(() => {
        if (activeId && (keyboard || initial.current)) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
        initial.current = false
    }, [activeId, keyboard])

    return createPortal(
        <motion.div
            {...attributes}
            ref={list}
            role="listbox"
            className={styles.list}
            aria-hidden={!present}
            data-keyboard={keyboard}
            onMouseDown={event => event.preventDefault()}
            initial={reduced ? false : { opacity: 0, scale: 0.975 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: reduced ? 0 : 0.19, ease: [0.16, 1, 0.3, 1] } }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.98, transition: { duration: 0.13, ease: 'easeOut' } }}
        >
            {children}
        </motion.div>,
        document.body,
    )
}
