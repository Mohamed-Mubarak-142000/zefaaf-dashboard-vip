import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { paths } from '@/app/router/paths'
import { SearchInput } from '@/shared/ui/form'

/** Top-bar client search. Submitting opens the VIP clients list filtered by the query. */
export function ClientSearchBox() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [value, setValue] = useState(params.get('q') ?? '')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = value.trim()
    navigate(q ? `${paths.support.clients}?q=${encodeURIComponent(q)}` : paths.support.clients)
  }

  return (
    <search className="w-full max-w-[353px]">
      <form onSubmit={onSubmit}>
        <SearchInput
          placeholder="ابحث هنا عن العملاء"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="p-4"
        />
      </form>
    </search>
  )
}
