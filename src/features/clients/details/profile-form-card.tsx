import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslations } from 'use-intl'

import { dialCodeOptions, useLookups } from '@/shared/config/lookups'
import { Button } from '@/shared/ui/button'
import { DatePicker, Field, Input, Select, type SelectOption } from '@/shared/ui/form'
import { FormSectionTitle, Panel } from '@/shared/ui/panel'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import { useUpdateClientProfile } from '../api'
import { clientProfileFormSchema, type ClientProfileFormValues } from '../model'
import { useClient, useClientId } from './client-context'

export function ProfileFormCard() {
  const t = useTranslations('clientDetails.profile')
  const { genderOptions, countryOptions, governorateOptions } = useLookups()
  const clientId = useClientId()
  const client = useClient()
  const update = useUpdateClientProfile(clientId)

  const form = useForm<ClientProfileFormValues>({
    resolver: zodResolver(clientProfileFormSchema),
    // `values` keeps the form in sync when the client is refetched.
    values: client
      ? {
          name: client.name,
          email: client.email,
          dialCode: client.dialCode,
          phone: client.phone,
          gender: client.gender,
          country: client.country,
          nationality: client.nationality,
          governorate: client.governorate,
          serviceStartAt: client.serviceStartAt,
          serviceEndAt: client.serviceEndAt,
        }
      : undefined,
  })
  const { errors, isDirty } = form.formState

  const selectField = (
    name: 'dialCode' | 'gender' | 'country' | 'nationality' | 'governorate',
    options: readonly SelectOption[],
  ) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <Select options={options} value={field.value ?? ''} onValueChange={field.onChange} />
      )}
    />
  )

  return (
    <Panel className="px-4">
      <LoadingRegion loading={!client} skeleton={<ProfileFormSkeleton />}>
        <form
          onSubmit={form.handleSubmit((values) => update.mutate(values))}
          noValidate
          className="flex flex-col gap-4"
        >
          <h2 className="text-heading text-ink">{t('title')}</h2>

          <fieldset className="flex flex-col gap-3">
            <legend className="contents">
              <FormSectionTitle>{t('sections.contact')}</FormSectionTitle>
            </legend>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <Field label={t('fields.name')} error={errors.name?.message}>
                <Input {...form.register('name')} />
              </Field>
              <Field label={t('fields.email')} error={errors.email?.message}>
                <Input type="email" dir="ltr" className="text-end" {...form.register('email')} />
              </Field>
              <Field label={t('fields.dialCode')}>{selectField('dialCode', dialCodeOptions)}</Field>
              <Field label={t('fields.phone')} error={errors.phone?.message}>
                <Input inputMode="tel" dir="ltr" className="text-end" {...form.register('phone')} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="contents">
              <FormSectionTitle>{t('sections.location')}</FormSectionTitle>
            </legend>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <Field label={t('fields.gender')}>{selectField('gender', genderOptions)}</Field>
              <Field label={t('fields.country')} error={errors.country?.message}>
                {selectField('country', countryOptions)}
              </Field>
              <Field label={t('fields.nationality')}>{selectField('nationality', countryOptions)}</Field>
              <Field label={t('fields.governorate')}>{selectField('governorate', governorateOptions)}</Field>
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="contents">
              <FormSectionTitle>{t('sections.service')}</FormSectionTitle>
            </legend>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid w-full max-w-[33.75rem] gap-3 sm:grid-cols-2">
                <Field label={t('fields.serviceStartAt')}>
                  <Controller
                    control={form.control}
                    name="serviceStartAt"
                    render={({ field }) => <DatePicker value={field.value ?? ''} onChange={field.onChange} />}
                  />
                </Field>
                <Field label={t('fields.serviceEndAt')}>
                  <Controller
                    control={form.control}
                    name="serviceEndAt"
                    render={({ field }) => <DatePicker value={field.value ?? ''} onChange={field.onChange} />}
                  />
                </Field>
              </div>
              <Button type="submit" variant="outline" disabled={!isDirty} loading={update.isPending}>
                {t('submit')}
              </Button>
            </div>
          </fieldset>
        </form>
      </LoadingRegion>
    </Panel>
  )
}

/** A label bar over a 48px pill — the footprint of a `md` Field. */
function FieldSkeleton() {
  return (
    <div className="flex flex-col gap-1.5">
      <Skeleton className="my-1 h-4 w-24" />
      <Skeleton className="h-12 rounded-full" />
    </div>
  )
}

function ProfileFormSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="my-1 h-5 w-32" />
      {[0, 1].map((section) => (
        <div key={section} className="flex flex-col gap-3">
          <Skeleton className="my-1 h-5 w-28" />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <FieldSkeleton key={index} />
            ))}
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-3">
        <Skeleton className="my-1 h-5 w-28" />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid w-full max-w-[33.75rem] gap-3 sm:grid-cols-2">
            <FieldSkeleton />
            <FieldSkeleton />
          </div>
          <Skeleton className="h-9 w-36 rounded-full" />
        </div>
      </div>
    </div>
  )
}
