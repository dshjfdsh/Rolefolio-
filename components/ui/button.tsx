import type {ButtonHTMLAttributes} from 'react'
import {cn} from '@/lib/utils'
export function Button({className,...props}:ButtonHTMLAttributes<HTMLButtonElement>){return <button type="button" className={cn('rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50',className)} {...props}/>}
