import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { SearchInput } from '@/shared/ui/form'

/** Top-bar client search. Submitting opens the VIP clients list filtered by the query. */
export function ClientSearchBox() {
  const t = useTranslations('clients.search')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [value, setValue] = useState(params.get('q') ?? '')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = value.trim()
    navigate(q ? `${paths.support.clients}?q=${encodeURIComponent(q)}` : paths.support.clients)
  }

  return (
    <search className="w-full max-w-72 max-sm:max-w-none">
      <form onSubmit={onSubmit}>
        <SearchInput
          placeholder={t('placeholder')}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-10 gap-2 px-4 py-0 text-body"
        />
      </form>
    </search>
  )
}
