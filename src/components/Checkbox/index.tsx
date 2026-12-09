import type { ComponentPropsWithoutRef } from 'react'
import clsx from 'clsx'
import styles from './checkbox.module.scss'

export type CheckboxProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'>

export function Checkbox({ className, ...props }: CheckboxProps) {
    return <input {...props} type="checkbox" className={clsx(styles.checkbox, className)} />
}

export function CheckboxIndicator({ checked }: { checked?: boolean }) {
    return <span aria-hidden="true" className={clsx(styles.checkbox, styles.indicator, checked && styles.checked)} />
}
