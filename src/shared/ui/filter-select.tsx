import { Field, Select, type SelectOption } from './form'

interface FilterSelectProps<T extends string> {
  label: string
  options: readonly SelectOption<T>[]
  value: T
  onValueChange: (value: T) => void
  className?: string
}

/** Labelled compact select used in list toolbars ("حالة الهوية", "نوع الطلب"…). */
export function FilterSelect<T extends string>({ label, className, ...props }: FilterSelectProps<T>) {
  return (
    <Field label={label} size="sm" className={className ?? 'w-full sm:w-[16.6875rem]'}>
      <Select {...props} />
    </Field>
  )
}
