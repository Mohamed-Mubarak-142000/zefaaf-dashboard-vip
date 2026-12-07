import { useQuery } from '@tanstack/react-query'
import { Controller, useForm, type Control } from 'react-hook-form'
import { useTranslations } from 'use-intl'

import { Button } from '@/shared/ui/button'
import { Field, NumberInput, Select } from '@/shared/ui/form'
import { Panel, SectionHeader } from '@/shared/ui/panel'
import { LoadingRegion, Skeleton, SkeletonText } from '@/shared/ui/skeleton'

import { clientPreferencesQuery, useUpdatePreferences } from '../api'
import {
  accountFields,
  partnerFields,
  usePreferenceOptions,
  type ClientPreferences,
  type PreferenceField,
} from '../preferences-fields'
import { useClient, useClientId } from './client-context'

export function PreferencesTab() {
  const t = useTranslations('clientDetails.preferences')
  const tLookups = useTranslations('lookups')
  const clientId = useClientId()
  const client = useClient()
  const { data, isPending } = useQuery(clientPreferencesQuery(clientId))
  const update = useUpdatePreferences(clientId)

  const form = useForm<ClientPreferences>({ values: data })

  return (
    <LoadingRegion
      loading={isPending || !client}
      skeleton={
        <div className="flex flex-col gap-4">
          <PreferenceCardSkeleton fieldCount={accountFields.length} />
          <PreferenceCardSkeleton fieldCount={partnerFields.length} />
          <Skeleton className="mt-2 h-9 w-[16.6875rem] max-w-full rounded-full" />
        </div>
      }
    >
      <form onSubmit={form.handleSubmit((values) => update.mutate(values))} className="flex flex-col gap-4">
        <PreferenceCard
          title={t('account.title')}
          description={t('account.description', {
            gender: client ? tLookups(`gender.${client.gender}`) : '-',
          })}
          group="account"
          fields={accountFields}
          control={form.control}
        />
        <PreferenceCard
          title={t('partner.title')}
          description={t('partner.description')}
          group="partner"
          fields={partnerFields}
          control={form.control}
        />
        <Button
          type="submit"
          className="mt-2 w-[16.6875rem] max-w-full"
          loading={update.isPending}
          disabled={!form.formState.isDirty}
        >
          {t('submit')}
        </Button>
      </form>
    </LoadingRegion>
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
  const t = useTranslations('preferences')
  const optionsFor = usePreferenceOptions()

  return (
    <Panel className="flex flex-col gap-3.5 px-4">
      <SectionHeader title={title} description={description} className="mb-2.5" />
      <div className="grid gap-x-3 gap-y-4 md:grid-cols-2 xl:grid-cols-4">
        {fields.map((spec) => (
          <Field key={spec.name} label={t(`fields.${spec.labelKey}`)}>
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
                    options={optionsFor(spec.options)}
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

/** Same footprint as a PreferenceCard: header, then a 4-column grid of label + 48px control. */
function PreferenceCardSkeleton({ fieldCount }: { fieldCount: number }) {
  return (
    <Panel className="flex flex-col gap-3.5 px-4">
      <div className="mb-2.5 flex flex-col gap-1.5">
        <Skeleton className="my-0.5 h-5 w-40" />
        <SkeletonText lines={1} className="max-w-xl" />
      </div>
      <div className="grid gap-x-3 gap-y-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: fieldCount }, (_, index) => (
          <div key={index} className="flex flex-col gap-1.5">
            <Skeleton className="my-1 h-4 w-28" />
            <Skeleton className="h-12 rounded-full" />
          </div>
        ))}
      </div>
    </Panel>
  )
}

export { PreferencesTab as Component }
