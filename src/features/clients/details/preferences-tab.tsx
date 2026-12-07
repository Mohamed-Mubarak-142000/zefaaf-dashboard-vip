import { useQuery } from '@tanstack/react-query'
import { Controller, useForm, type Control } from 'react-hook-form'

import { Button } from '@/shared/ui/button'
import { Field, NumberInput, Select } from '@/shared/ui/form'
import { genderOptions, labelOf } from '@/shared/config/lookups'
import { Panel, SectionHeader } from '@/shared/ui/panel'
import { Spinner } from '@/shared/ui/spinner'

import { clientPreferencesQuery, useUpdatePreferences } from '../api'
import {
  accountFields,
  partnerFields,
  type ClientPreferences,
  type PreferenceField,
} from '../preferences-fields'
import { useClient } from './client-context'

export function PreferencesTab() {
  const client = useClient()
  const { data, isPending } = useQuery(clientPreferencesQuery(client.id))
  const update = useUpdatePreferences(client.id)

  const form = useForm<ClientPreferences>({ values: data })

  if (isPending) return <Spinner className="mx-auto mt-10 size-8 text-brand" />

  return (
    <form onSubmit={form.handleSubmit((values) => update.mutate(values))} className="flex flex-col gap-4">
      <PreferenceCard
        title="بيانات صاحب الحساب"
        description={`تصف حساب VIP نفسه (${labelOf(genderOptions, client.gender)}).`}
        group="account"
        fields={accountFields}
        control={form.control}
      />
      <PreferenceCard
        title="تفضيلات الشريك"
        description="ما الذي يبحث عنه صاحب الحساب في شريك الحياة — اترك أي حقل فارغاً لتخطي هذا الفلتر."
        group="partner"
        fields={partnerFields}
        control={form.control}
      />
      <Button
        type="submit"
        className="mt-2 w-[267px] max-w-full"
        loading={update.isPending}
        disabled={!form.formState.isDirty}
      >
        حفظ البيانات و التفضيلات
      </Button>
    </form>
  )
}

interface PreferenceCardProps {
  title: string
  description: string
  group: keyof ClientPreferences
  fields: readonly PreferenceField[]
  control: Control<ClientPreferences>
}

function PreferenceCard({ title, description, group, fields, control }: PreferenceCardProps) {
  return (
    <Panel className="flex flex-col gap-3.5 px-4">
      <SectionHeader title={title} description={description} className="mb-2.5" />
      <div className="grid gap-x-3 gap-y-4 md:grid-cols-2 xl:grid-cols-4">
        {fields.map((spec) => (
          <Field key={spec.name} label={spec.label}>
            <Controller
              control={control}
              name={`${group}.${spec.name}`}
              render={({ field }) =>
                spec.kind === 'number' ? (
                  <NumberInput
                    value={typeof field.value === 'number' ? field.value : null}
                    onChange={field.onChange}
                    min={spec.min}
                    max={spec.max}
                  />
                ) : (
                  <Select
                    options={spec.options}
                    placeholder="-"
                    value={typeof field.value === 'string' ? field.value : ''}
                    onValueChange={field.onChange}
                  />
                )
              }
            />
          </Field>
        ))}
      </div>
    </Panel>
  )
}

export { PreferencesTab as Component }
