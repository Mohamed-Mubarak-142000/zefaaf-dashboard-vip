import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { countryOptions, dialCodeOptions, genderOptions, governorateOptions } from '@/shared/config/lookups'
import { Button } from '@/shared/ui/button'
import { DatePicker, Field, Input, Select } from '@/shared/ui/form'
import { FormSectionTitle, Panel } from '@/shared/ui/panel'

import { useUpdateClientProfile } from '../api'
import { clientProfileFormSchema, type ClientProfileFormValues } from '../model'
import { useClient } from './client-context'

export function ProfileFormCard() {
  const client = useClient()
  const update = useUpdateClientProfile(client.id)

  const form = useForm<ClientProfileFormValues>({
    resolver: zodResolver(clientProfileFormSchema),
    // `values` keeps the form in sync when the client is refetched.
    values: {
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
    },
  })
  const { errors, isDirty } = form.formState

  const selectField = (
    name: 'dialCode' | 'gender' | 'country' | 'nationality' | 'governorate',
    options: typeof countryOptions,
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
      <form
        onSubmit={form.handleSubmit((values) => update.mutate(values))}
        noValidate
        className="flex flex-col gap-4"
      >
        <h2 className="text-heading text-ink">الملف الشخصي</h2>

        <fieldset className="flex flex-col gap-3">
          <legend className="contents">
            <FormSectionTitle>بيانات التواصل</FormSectionTitle>
          </legend>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Field label="الاسم الكامل" error={errors.name?.message}>
              <Input {...form.register('name')} />
            </Field>
            <Field label="البريد الإلكتروني" error={errors.email?.message}>
              <Input type="email" dir="ltr" className="text-end" {...form.register('email')} />
            </Field>
            <Field label="مفتاح الاتصال">{selectField('dialCode', dialCodeOptions)}</Field>
            <Field label="الهاتف" error={errors.phone?.message}>
              <Input inputMode="tel" dir="ltr" className="text-end" {...form.register('phone')} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="contents">
            <FormSectionTitle>الموقع والجنس</FormSectionTitle>
          </legend>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Field label="الجنس">{selectField('gender', genderOptions)}</Field>
            <Field label="الدولة" error={errors.country?.message}>
              {selectField('country', countryOptions)}
            </Field>
            <Field label="الجنسية">{selectField('nationality', countryOptions)}</Field>
            <Field label="المحافظة">{selectField('governorate', governorateOptions)}</Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="contents">
            <FormSectionTitle>فترة الخدمة</FormSectionTitle>
          </legend>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="grid w-full max-w-[540px] gap-3 sm:grid-cols-2">
              <Field label="تاريخ بدء الخدمة">
                <Controller
                  control={form.control}
                  name="serviceStartAt"
                  render={({ field }) => <DatePicker value={field.value ?? ''} onChange={field.onChange} />}
                />
              </Field>
              <Field label="تاريخ انتهاء الخدمة">
                <Controller
                  control={form.control}
                  name="serviceEndAt"
                  render={({ field }) => <DatePicker value={field.value ?? ''} onChange={field.onChange} />}
                />
              </Field>
            </div>
            <Button type="submit" variant="outline" disabled={!isDirty} loading={update.isPending}>
              حفظ الملف الشخصي
            </Button>
          </div>
        </fieldset>
      </form>
    </Panel>
  )
}
