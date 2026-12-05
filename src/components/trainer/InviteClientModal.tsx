import React from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { SingleUseInviteGenerator } from '../roster/SingleUseInviteGenerator'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export const InviteClientModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user } = useAuth()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 dark:bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-1">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-20 p-2 rounded-xl bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <SingleUseInviteGenerator trainerId={user?.id} />
      </div>
    </div>
  )
}
