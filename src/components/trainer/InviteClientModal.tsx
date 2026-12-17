import React from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { SingleUseInviteGenerator } from '../roster/SingleUseInviteGenerator'

interface Props {
  isOpen: boolean
  onClose: () => void
  occupiedSeats?: number
  maxClients?: number
}

export const InviteClientModal: React.FC<Props> = ({ isOpen, onClose, occupiedSeats, maxClients }) => {
  const { user } = useAuth()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-surface border border-hairline shadow-sm p-1">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-20 p-2 rounded-lg bg-surface-subtle border border-hairline text-ink-secondary hover:text-ink transition"
        >
          <X className="w-4 h-4" />
        </button>

        <SingleUseInviteGenerator
          trainerId={user?.id}
          occupiedSeats={occupiedSeats}
          maxClients={maxClients}
        />
      </div>
    </div>
  )
}
