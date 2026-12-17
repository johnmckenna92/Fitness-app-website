import React, { useState } from 'react'
import { SEO } from '../components/seo/SEO'
import { ProfileTab, type ProfileFormData } from '../components/settings/ProfileTab'
import { PreferencesTab } from '../components/settings/PreferencesTab'
import { NotificationsTab } from '../components/settings/NotificationsTab'
import { SecurityTab } from '../components/settings/SecurityTab'
import { User, Sliders, Bell, Shield, Zap, CheckCircle } from 'lucide-react'

type TabKey = 'profile' | 'preferences' | 'notifications' | 'security'

export const TrainerSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('profile')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [profileFormData, setProfileFormData] = useState<ProfileFormData>({})

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'profile', label: 'Profile & Branding', icon: User },
    { key: 'preferences', label: 'Preferences', icon: Sliders },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'security', label: 'Account & Security', icon: Shield },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SEO title="Settings & Account Hub | MacroStack Coach Workspace" />

      {/* Header */}
      <div className="pb-6 border-b border-hairline">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded bg-accent-soft border border-accent-border text-[10px] font-bold uppercase tracking-wider text-accent-text flex items-center gap-1">
            <Zap className="w-3 h-3" />
            Trainer Configuration Hub
          </span>
        </div>
        <h1 className="text-2xl font-bold text-ink">Settings & Account Hub</h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          Organise your public brand profile, system appearance, notification preferences, and workspace security.
        </p>
      </div>

      {/* Responsive Layout: Sidebar on Desktop, Horizontal Scroll on Mobile */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Navigation Sidebar */}
        <aside className="md:col-span-1">
          <nav aria-label="Settings Tabs" className="flex md:flex-col overflow-x-auto gap-1.5 p-1.5 bg-surface-subtle rounded-xl border border-hairline">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition text-left w-full ${
                    active
                      ? 'bg-surface text-accent-text border border-hairline'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Content Pane with Transition */}
        <div className="md:col-span-3 transition-opacity duration-200">
          {activeTab === 'profile' && (
            <ProfileTab
              onToast={showToast}
              formData={profileFormData}
              onFormChange={setProfileFormData}
            />
          )}
          {activeTab === 'preferences' && <PreferencesTab />}
          {activeTab === 'notifications' && <NotificationsTab onToast={showToast} />}
          {activeTab === 'security' && <SecurityTab />}
        </div>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-surface text-ink border border-accent-border rounded-xl shadow-sm text-xs font-medium animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <CheckCircle className="w-4 h-4 shrink-0 text-accent-text" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
