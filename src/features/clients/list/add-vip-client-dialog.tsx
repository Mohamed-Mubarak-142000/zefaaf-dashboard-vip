import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { countryOptions, dialCodeOptions, genderOptions } from '@/shared/config/lookups'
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
      <DialogContent size="xl" title="إضافة عميل VIP يدوياً">
        <form onSubmit={onSubmit} noValidate className="contents">
          <DialogBody className="gap-4 pt-6">
            <Alert tone="brand" shape="pill">
              لإضافة عميل كان يتم التواصل معه سابقاً عبر واتساب وقد دفع بالفعل مقابل الخدمة — لا يحتاج إلى كود
              وكيل محلي. سيتم إنشاء حساب له وإرسال بيانات الدخول على بريده الإلكتروني
            </Alert>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="الاسم الكامل" size="sm" error={errors.name?.message}>
                <Input placeholder="ادخل الاسم الكامل" autoComplete="name" {...form.register('name')} />
              </Field>
              <Field label="البريد الالكتروني" size="sm" error={errors.email?.message}>
                <Input
                  type="email"
                  dir="ltr"
                  placeholder="ادخل البريد الالكتروني"
                  autoComplete="email"
                  {...form.register('email')}
                />
              </Field>

              <Field label="مفتاح الاتصال" size="sm" error={errors.dialCode?.message}>
                <Controller
                  control={form.control}
                  name="dialCode"
                  render={({ field }) => (
                    <Select options={dialCodeOptions} value={field.value} onValueChange={field.onChange} />
                  )}
                />
              </Field>
              <Field label="الهاتف" size="sm" error={errors.phone?.message}>
                <Input
                  inputMode="tel"
                  dir="ltr"
                  placeholder="ادخل رقم الهاتف"
                  autoComplete="tel-national"
                  {...form.register('phone')}
                />
              </Field>

              <Field label="الجنس" size="sm" error={errors.gender?.message}>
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
              <Field label="الدولة" size="sm" error={errors.country?.message}>
                <Controller
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <Select options={countryOptions} value={field.value} onValueChange={field.onChange} />
                  )}
                />
              </Field>

              <Field label="الجنسية" size="sm" error={errors.nationality?.message}>
                <Controller
                  control={form.control}
                  name="nationality"
                  render={({ field }) => (
                    <Select options={countryOptions} value={field.value} onValueChange={field.onChange} />
                  )}
                />
              </Field>
              <Field
                label="تاريخ بداية الخدمة"
                size="sm"
                error={errors.serviceStartAt?.message}
                hint="تاريخ الدفع الفعلي عبر واتساب — تُحسب مدة الخدمة شهراً واحداً من هذا التاريخ."
              >
                <Controller
                  control={form.control}
                  name="serviceStartAt"
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="ادخل تاريخ بداية الخدمة"
                    />
                  )}
                />
              </Field>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="submit" size="md" loading={createClient.isPending}>
              إنشاء الحساب وإرسال بيانات الدخول
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
