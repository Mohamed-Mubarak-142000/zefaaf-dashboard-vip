import { IdentityVerificationCard } from './identity-verification-card'
import { ProfileFormCard } from './profile-form-card'

export function ProfileTab() {
  return (
    <div className="flex flex-col gap-4">
      <IdentityVerificationCard />
      <ProfileFormCard />
    </div>
  )
}

export { ProfileTab as Component }
