import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslations } from 'use-intl'

import { dialCodeOptions, useLookups } from '@/shared/config/lookups'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'
import { DatePicker, Field, Input, Select } from '@/shared/ui/form'

import { useCreateVipClient } from '../api'
import { createVipClientSchema, type CreateVipClientInput } from '../model'

const defaults: Partial<CreateVipClientInput> = {
  name: '',
  email: '',
  dialCode: '+20',
  phone: '',
  country: '',
  nationality: '',
  serviceStartAt: '',
}

interface AddVipClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddVipClientDialog({ open, onOpenChange }: AddVipClientDialogProps) {
  const t = useTranslations('clients.addDialog')
  const { genderOptions, countryOptions } = useLookups()
  const createClient = useCreateVipClient()
  const form = useForm<CreateVipClientInput>({
    resolver: zodResolver(createVipClientSchema),
    defaultValues: defaults,
  })
  const { errors } = form.formState

  const close = (next: boolean) => {
    if (!next) form.reset(defaults)
    onOpenChange(next)
  }

  const onSubmit = form.handleSubmit(async (values) => {
    await createClient.mutateAsync(values)
    close(false)
  })

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="xl" title={t('title')}>
        <form onSubmit={onSubmit} noValidate className="contents">
          <DialogBody className="gap-4 pt-6">
            <Alert tone="brand" shape="pill">
              {t('notice')}
            </Alert>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('fields.name.label')} size="sm" error={errors.name?.message}>
                <Input
                  placeholder={t('fields.name.placeholder')}
                  autoComplete="name"
                  {...form.register('name')}
                />
              </Field>
              <Field label={t('fields.email.label')} size="sm" error={errors.email?.message}>
                <Input
                  type="email"
                  dir="ltr"
                  placeholder={t('fields.email.placeholder')}
                  autoComplete="email"
                  {...form.register('email')}
                />
              </Field>

              <Field label={t('fields.dialCode.label')} size="sm" error={errors.dialCode?.message}>
                <Controller
                  control={form.control}
                  name="dialCode"
                  render={({ field }) => (
                    <Select options={dialCodeOptions} value={field.value} onValueChange={field.onChange} />
                  )}
                />
              </Field>
              <Field label={t('fields.phone.label')} size="sm" error={errors.phone?.message}>
                <Input
                  inputMode="tel"
                  dir="ltr"
                  placeholder={t('fields.phone.placeholder')}
                  autoComplete="tel-national"
                  {...form.register('phone')}
                />
              </Field>

              <Field label={t('fields.gender.label')} size="sm" error={errors.gender?.message}>
                <Controller
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <Select
                      options={genderOptions}
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                    />
                  )}
                />
              </Field>
              <Field label={t('fields.country.label')} size="sm" error={errors.country?.message}>
                <Controller
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <Select options={countryOptions} value={field.value} onValueChange={field.onChange} />
                  )}
                />
              </Field>

              <Field label={t('fields.nationality.label')} size="sm" error={errors.nationality?.message}>
                <Controller
                  control={form.control}
                  name="nationality"
                  render={({ field }) => (
                    <Select options={countryOptions} value={field.value} onValueChange={field.onChange} />
                  )}
                />
              </Field>
              <Field
                label={t('fields.serviceStartAt.label')}
                size="sm"
                error={errors.serviceStartAt?.message}
                hint={t('fields.serviceStartAt.hint')}
              >
                <Controller
                  control={form.control}
                  name="serviceStartAt"
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={t('fields.serviceStartAt.placeholder')}
                    />
                  )}
                />
              </Field>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="submit" size="md" loading={createClient.isPending}>
              {t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
