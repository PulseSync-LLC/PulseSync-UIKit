import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import { DropdownList } from './DropdownList'
import styles from './dropdownSelect.module.scss'

export type DropdownSelectOption<T extends string | number = string | number> = {
    value: T
    label: string
    icon?: React.ReactNode
    description?: string
    disabled?: boolean
}

export type DropdownSelectProps<T extends string | number = string | number> = Pick<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'disabled' | 'className'
> & {
    options: readonly DropdownSelectOption<T>[]
    value?: T | null
    onChange: (value: T) => void
    placeholder?: string
    placeholderIcon?: React.ReactNode
}

function OptionContent({ icon, label, description }: { icon?: React.ReactNode; label?: string; description?: string }) {
    return (
        <>
            {icon && (
                <span className={styles.icon} aria-hidden="true">
                    {icon}
                </span>
            )}
            <span className={styles.copy}>
                <span>{label}</span>
                {description && <span className={styles.description}>{description}</span>}
            </span>
        </>
    )
}

export function DropdownSelect<T extends string | number>({
    options,
    value,
    onChange,
    placeholder,
    placeholderIcon,
    disabled,
    className,
    ...attributes
}: DropdownSelectProps<T>) {
    const trigger = useRef<HTMLButtonElement>(null)
    const listId = useId()
    const [activeValue, setActiveValue] = useState<T | null>(null)
    const [keyboard, setKeyboard] = useState(false)
    const search = useRef({ text: '', time: 0 })
    const selected = options.find(option => option.value === value)
    const enabled = options.filter(option => !option.disabled)
    const unavailable = disabled || !enabled.length
    const open = activeValue !== null && !unavailable
    const active = enabled.find(option => option.value === activeValue) ?? (selected && !selected.disabled ? selected : enabled[0])
    const activeId = open ? listId + '-' + options.indexOf(active) : undefined

    const close = useCallback(() => {
        setActiveValue(null)
        search.current.text = ''
    }, [])

    useEffect(() => {
        if (unavailable) close()
    }, [unavailable, close])

    function choose(option: DropdownSelectOption<T>) {
        if (!open || option.disabled) return
        close()
        if (option.value !== value) onChange(option.value)
    }

    function handleKey(event: React.KeyboardEvent<HTMLButtonElement>) {
        if (unavailable || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
        const { key } = event
        if (key === 'Tab') {
            close()
            return
        }
        let next = enabled.indexOf(active)
        const last = enabled.length - 1
        switch (key) {
            case 'Escape':
                if (!open) return
                close()
                break
            case ' ':
            case 'Enter':
                if (!event.repeat) {
                    if (open) choose(active)
                    else setActiveValue(active.value)
                }
                break
            case 'ArrowDown':
                if (open) next = Math.min(next + 1, last)
                setActiveValue(enabled[next].value)
                break
            case 'ArrowUp':
                if (open) next = Math.max(next - 1, 0)
                else if (!selected || selected.disabled) next = last
                setActiveValue(enabled[next].value)
                break
            case 'Home':
            case 'End':
                setActiveValue(enabled[key === 'Home' ? 0 : last].value)
                break
            default: {
                if (key.length !== 1 || event.altKey) return
                const previous = event.timeStamp - search.current.time < 600 ? search.current.text : ''
                const letter = key.toLocaleLowerCase()
                const text = previous === letter ? letter : previous + letter
                search.current = { text, time: event.timeStamp }
                const start = text === letter ? next + 1 : next
                const match = [...enabled.slice(start), ...enabled.slice(0, start)].find(option => option.label.toLocaleLowerCase().startsWith(text))
                if (match) setActiveValue(match.value)
            }
        }
        setKeyboard(true)
        event.preventDefault()
        event.stopPropagation()
    }

    return (
        <>
            <button
                {...attributes}
                type="button"
                ref={trigger}
                className={clsx(styles.trigger, className)}
                role="combobox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-activedescendant={activeId}
                aria-description={selected?.description}
                disabled={unavailable}
                onKeyDown={handleKey}
                onBlur={close}
                onClick={event => {
                    event.currentTarget.focus({ preventScroll: true })
                    setKeyboard(event.detail === 0)
                    if (open) close()
                    else setActiveValue(active.value)
                }}
            >
                <OptionContent
                    icon={selected ? selected.icon : placeholderIcon}
                    label={selected?.label ?? placeholder}
                    description={selected?.description}
                />
                <svg className={styles.chevron} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path d="m4.5 7 4.5 4.5L13.5 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            <AnimatePresence>
                {open && (
                    <DropdownList
                        trigger={trigger}
                        id={listId}
                        activeId={activeId}
                        keyboard={keyboard}
                        aria-label={attributes['aria-label']}
                        aria-labelledby={attributes['aria-labelledby']}
                        onDismiss={close}
                    >
                        {options.map((option, index) => (
                            <div
                                key={typeof option.value + ':' + option.value}
                                id={listId + '-' + index}
                                className={styles.option}
                                role="option"
                                aria-selected={option === selected}
                                aria-disabled={option.disabled}
                                data-focused={keyboard && option === active}
                                onPointerMove={event => {
                                    if (event.pointerType === 'touch') return
                                    if (keyboard) setKeyboard(false)
                                    if (!option.disabled && option !== active) setActiveValue(option.value)
                                }}
                                onClick={() => choose(option)}
                            >
                                <OptionContent icon={option.icon} label={option.label} description={option.description} />
                                {option === selected && (
                                    <svg className={styles.check} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                                        <path d="m5 9 2.6 2.6L13 6.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                )}
                            </div>
                        ))}
                    </DropdownList>
                )}
            </AnimatePresence>
        </>
    )
}
