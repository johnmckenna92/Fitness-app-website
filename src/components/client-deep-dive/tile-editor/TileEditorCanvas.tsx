import { useState, useEffect } from 'react'
import {
  Smartphone,
  Pin,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Save,
  RotateCcw,
  Check,
  AlertTriangle,
  Sliders,
  Lock,
  GripVertical,
} from 'lucide-react'
import { useTileEditorStore, type TileConfig } from '../../../stores/useTileEditorStore'
import { isAddonSuiteActive } from '../../marketplace/addonCatalog'
import { supabase } from '../../../lib/supabase'
import type { Json, Tables } from '../../../types/database'

type Profile = Tables<'profiles'>

interface TileEditorCanvasProps {
  trainerId: string
  client: Profile
  onClientUpdated?: (updated: Profile) => void
  activeAddons?: string[]
}
interface TileRowProps {
  tile: TileConfig
  idx: number
  useCustomLayout: boolean
  isDragOver: boolean
  isBeingDragged: boolean
  onDragStart: (e: React.DragEvent) => void
  onDragOver: (e: React.DragEvent) => void
  onDragLeave: () => void
  onDrop: (e: React.DragEvent) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onTogglePin: () => void
  onHide: () => void
  onRemove: () => void
  isFirst: boolean
  isLast: boolean
}

const TileRow: React.FC<TileRowProps> = ({
  tile,
  idx,
  useCustomLayout,
  isDragOver,
  isBeingDragged,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onMoveUp,
  onMoveDown,
  onTogglePin,
  onHide,
  onRemove,
  isFirst,
  isLast,
}) => (
  <div
    draggable={useCustomLayout}
    onDragStart={onDragStart}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
    className={`flex items-center justify-between p-2 rounded-lg text-xs transition ${
      isDragOver ? 'border border-emerald-500 bg-emerald-500/20' : 'hover:bg-zinc-900/50'
    } ${isBeingDragged ? 'opacity-40' : ''}`}
  >
    <div className="flex items-center space-x-2">
      {useCustomLayout && <GripVertical className="h-3.5 w-3.5 text-zinc-500 cursor-grab active:cursor-grabbing" />}
      <div className="flex items-center space-x-0.5 text-zinc-500">
        {useCustomLayout ? (
          <>
            <button onClick={onMoveUp} disabled={isFirst} className="p-0.5 hover:text-white disabled:opacity-20">
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button onClick={onMoveDown} disabled={isLast} className="p-0.5 hover:text-white disabled:opacity-20">
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <span className="font-mono text-xs text-zinc-600 w-5 text-center">#{idx + 1}</span>
        )}
      </div>
      <span className="font-semibold text-white">{tile.title}</span>
      {tile.isPinned && (
        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-1">
          <Pin className="h-2.5 w-2.5" /> Pinned
        </span>
      )}
    </div>

    <div className="flex items-center gap-2">
      {useCustomLayout ? (
        <>
          <button
            onClick={onTogglePin}
            className={`rounded px-2 py-0.5 text-[11px] border ${
              tile.isPinned ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-zinc-800 text-zinc-400'
            }`}
          >
            {tile.isPinned ? 'Pinned' : 'Pin'}
          </button>
          <button
            onClick={onHide}
            className="rounded px-2 py-0.5 text-[11px] border border-zinc-800 text-zinc-400 hover:text-white"
          >
            Hide
          </button>
          <button onClick={onRemove} className="p-1 text-zinc-500 hover:text-rose-400">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </>
      ) : (
        <span className="text-[11px] text-zinc-500 font-mono">#{idx + 1}</span>
      )}
    </div>
  </div>
)
const HiddenTileRow: React.FC<{
  tile: TileConfig
  useCustomLayout: boolean
  onDragStart: (e: React.DragEvent) => void
  onActivate: () => void
  onRemove: () => void
}> = ({ tile, useCustomLayout, onDragStart, onActivate, onRemove }) => (
  <div
    draggable={useCustomLayout}
    onDragStart={onDragStart}
    className="flex items-center justify-between p-2 rounded-lg opacity-60 bg-zinc-900 border border-zinc-800 text-xs text-zinc-400"
  >
    <div className="flex items-center space-x-2">
      {useCustomLayout && <GripVertical className="h-3.5 w-3.5 text-zinc-500 cursor-grab" />}
      <span className="font-medium text-zinc-300">{tile.title}</span>
    </div>
    {useCustomLayout && (
      <div className="flex items-center gap-2">
        <button
          onClick={onActivate}
          className="rounded px-2 py-0.5 text-[11px] border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
        >
          Activate
        </button>
        <button onClick={onRemove} className="p-1 text-zinc-500 hover:text-rose-400">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    )}
  </div>
)



export const TileEditorCanvas = ({
  trainerId,
  client,
  onClientUpdated,
  activeAddons = [],
}: TileEditorCanvasProps) => {
  const {
    tiles,
    catalog,
    isDirty,
    isSaving,
    initialize,
    moveUp,
    moveDown,
    reorderTiles,
    setTileVisibility,
    togglePin,
    toggleVisibility,
    addTile,
    removeTile,
    resetToDefault,
    setSaving,
    setDirty,
  } = useTileEditorStore()

  const isDeactivated = client.client_state === 'deactivated'
  const [useCustomLayout, setUseCustomLayout] = useState(Boolean(client.use_custom_layout))
  const effectiveCustomLayout = useCustomLayout && !isDeactivated
  const [toggling, setToggling] = useState(false)
  const [saveStatus, setSaveStatus] = useState<string | null>(null)
  const [showCatalog, setShowCatalog] = useState(false)
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null)
  const [dragOverZone, setDragOverZone] = useState<'visible' | 'hidden' | null>(null)
  const [dragOverTileId, setDragOverTileId] = useState<string | null>(null)

  useEffect(() => {
    setUseCustomLayout(Boolean(client.use_custom_layout))
  }, [client.id, client.use_custom_layout])

  useEffect(() => {
    async function loadLayout() {
      try {
        if (
          client.use_custom_layout &&
          client.custom_home_layout &&
          Array.isArray(client.custom_home_layout) &&
          client.custom_home_layout.length > 0
        ) {
          initialize(client.custom_home_layout as unknown as TileConfig[], activeAddons)
          return
        }

        const { data } = await supabase
          .from('trainer_ui_configs')
          .select('home_layout')
          .eq('trainer_id', trainerId)
          .maybeSingle()

        if (data?.home_layout) {
          initialize(data.home_layout as unknown as TileConfig[], activeAddons)
        } else {
          initialize(null, activeAddons)
        }
      } catch (err) {
        console.error('Error loading mobile layout config:', err)
        initialize(null, activeAddons)
      }
    }
    loadLayout()
  }, [trainerId, client.id, client.use_custom_layout, client.custom_home_layout, activeAddons, initialize])

  const handleToggleCustom = async () => {
    if (isDeactivated) return
    const nextVal = !useCustomLayout
    setToggling(true)
    setSaveStatus(null)
    try {
      if (nextVal) {
        const layoutToSave =
          client.custom_home_layout &&
          Array.isArray(client.custom_home_layout) &&
          client.custom_home_layout.length > 0
            ? client.custom_home_layout
            : (tiles as unknown as Json)

        const { data, error } = await supabase
          .from('profiles')
          .update({
            use_custom_layout: true,
            custom_home_layout: layoutToSave,
            updated_at: new Date().toISOString(),
          })
          .eq('id', client.id)
          .select()
          .single()

        if (error) throw error
        setUseCustomLayout(true)
        if (data) onClientUpdated?.(data)
        initialize(layoutToSave as unknown as TileConfig[], activeAddons)
        setSaveStatus(`Custom layout enabled for ${client.full_name || 'athlete'}.`)
      } else {
        const { data, error } = await supabase
          .from('profiles')
          .update({
            use_custom_layout: false,
            updated_at: new Date().toISOString(),
          })
          .eq('id', client.id)
          .select()
          .single()

        if (error) throw error
        setUseCustomLayout(false)
        if (data) onClientUpdated?.(data)

        const { data: globalConfig } = await supabase
          .from('trainer_ui_configs')
          .select('home_layout')
          .eq('trainer_id', trainerId)
          .maybeSingle()

        initialize((globalConfig?.home_layout as unknown as TileConfig[]) || null, activeAddons)
        setSaveStatus('Reverted to global trainer default layout.')
      }
      setTimeout(() => setSaveStatus(null), 3500)
    } catch (err: unknown) {
      console.error('Toggle custom layout error:', err)
      setSaveStatus(`Toggle failed: ${(err as Error).message || 'Network error'}`)
    } finally {
      setToggling(false)
    }
  }

  const handleSave = async () => {
    if (!effectiveCustomLayout) return
    setSaving(true)
    setSaveStatus(null)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          use_custom_layout: true,
          custom_home_layout: tiles as unknown as Json,
          updated_at: new Date().toISOString(),
        })
        .eq('id', client.id)
        .select()
        .single()

      if (error) throw error
      if (data) onClientUpdated?.(data)
      setDirty(false)
      setSaveStatus(`Bespoke mobile layout saved for ${client.full_name || 'athlete'}.`)
      setTimeout(() => setSaveStatus(null), 3000)
    } catch (err: unknown) {
      console.error('Save error:', err)
      setSaveStatus(`Failed to save: ${(err as Error).message || 'Network error'}`)
    } finally {
      setSaving(false)
    }
  }

  const unassignedCatalog = catalog.filter(
    (c) => (!c.requiredAddon || isAddonSuiteActive(activeAddons, c.requiredAddon)) && !tiles.some((t) => t.id === c.id)
  )

  // Live preview tiles: strictly visible only, pinned tile forced to index 0, rest sorted by order
  const previewTiles = (() => {
    const visibleTiles = tiles.filter((t) => t.visible)
    const pinnedTile = visibleTiles.find((t) => t.isPinned)
    const unpinnedTiles = visibleTiles
      .filter((t) => !t.isPinned)
      .sort((a, b) => a.order - b.order)
    return pinnedTile ? [pinnedTile, ...unpinnedTiles] : unpinnedTiles
  })()

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-6">
      {/* Master Per-Client Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
              useCustomLayout
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-zinc-800 bg-zinc-900 text-zinc-500'
            }`}
          >
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">
                Enable Custom Layout for {client.full_name || 'Athlete'}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                  useCustomLayout
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-500'
                }`}
              >
                {useCustomLayout ? 'Per-Client Override Active' : 'Trainer Global Default'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {useCustomLayout
                ? `Custom home screen override is active. Changes made here apply solely to ${client.full_name || 'this athlete'}.`
                : 'Mobile app receives your global trainer layout. Toggle ON to customise widgets for this client.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={useCustomLayout}
          onClick={handleToggleCustom}
          disabled={toggling || isDeactivated}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
            useCustomLayout ? 'bg-emerald-500' : 'bg-zinc-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              useCustomLayout ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-semibold text-white">Web-to-Mobile Tile Editor</h3>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              {useCustomLayout ? 'Bespoke Editor' : 'Read-Only Preview'}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            {useCustomLayout
              ? `Pin, reorder, and configure widgets displayed on ${client.full_name || 'the athlete'}'s mobile app.`
              : 'Showing global configuration preview. Enable custom layout above to personalise.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {effectiveCustomLayout && (
            <button
              onClick={resetToDefault}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs text-zinc-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Defaults</span>
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!effectiveCustomLayout || isSaving || !isDirty}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {!useCustomLayout
                ? 'Global Default Active'
                : isSaving
                ? 'Saving Layout...'
                : isDirty
                ? 'Save Custom Layout'
                : 'Saved'}
            </span>
          </button>
        </div>
      </div>

      {saveStatus && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-400">
          <Check className="h-4 w-4 shrink-0" />
          <span>{saveStatus}</span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Mobile Viewport Simulation */}
        <div className="flex justify-center lg:col-span-5">
          <div className="relative w-72 rounded-[2.5rem] border-4 border-zinc-800 bg-zinc-950 p-4 shadow-2xl sm:w-80">
            <div className="mx-auto mb-3 h-4 w-28 rounded-full bg-zinc-900 border border-zinc-800" />
            <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-semibold text-zinc-400">
              <span>Client Home View</span>
              <span className="text-emerald-400">Live Preview</span>
            </div>

            <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
              {previewTiles.map((tile) => {
                const isGated = tile.requiredAddon && !isAddonSuiteActive(activeAddons, tile.requiredAddon)
                return (
                  <div
                    key={tile.id}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3 text-xs transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {tile.isPinned && <Pin className="h-3 w-3 text-emerald-400 fill-emerald-400" />}
                          <span className="font-semibold text-white">{tile.title}</span>
                          {tile.requiredAddon && (
                            <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-400 border border-amber-500/20">
                              PREMIUM
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10px] text-zinc-400 line-clamp-1">{tile.description}</p>
                        {isGated && (
                          <div className="mt-1 flex items-center gap-1 text-[9px] font-semibold text-amber-400">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            <span>Requires Coach Add-on</span>
                          </div>
                        )}
                      </div>

                      {effectiveCustomLayout && (
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => togglePin(tile.id)}
                            className={`p-1 rounded ${tile.isPinned ? 'text-emerald-400' : 'text-zinc-500'}`}
                          >
                            <Pin className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => toggleVisibility(tile.id)}
                            className={`p-1 rounded ${tile.visible ? 'text-zinc-300' : 'text-zinc-600'}`}
                          >
                            {tile.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-zinc-700" />
          </div>
        </div>

        {/* Configuration List (Right side) */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-white">Active Mobile Tiles ({tiles.length})</h4>
              {!useCustomLayout && (
                <span className="flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400">
                  <Lock className="h-3 w-3" />
                  Locked to Global
                </span>
              )}
            </div>
            {effectiveCustomLayout && (
              <button
                onClick={() => setShowCatalog(!showCatalog)}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add From Catalog ({unassignedCatalog.length})</span>
              </button>
            )}
          </div>

          {!useCustomLayout && (
            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-xs text-zinc-400">
              <Lock className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                Inheriting master workspace default widgets. Turn ON &apos;Enable Custom Layout&apos; above to drag, drop, and configure a bespoke layout.
              </span>
            </div>
          )}

          {showCatalog && (
            <div className="rounded-xl border border-zinc-700 bg-zinc-950 p-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Available Widgets</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {unassignedCatalog.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-xs">
                    <div>
                      <div className="font-semibold text-white">{c.title}</div>
                      <span className="text-[10px] text-zinc-400 line-clamp-1">{c.description}</span>
                    </div>
                    <button
                      onClick={() => addTile(c.id)}
                      className="rounded bg-emerald-500 px-2 py-1 text-[11px] font-bold text-zinc-950 hover:bg-emerald-400"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {/* Active / Visible Dropzone */}
            <div
              onDragOver={(e) => {
                if (useCustomLayout) {
                  e.preventDefault()
                  setDragOverZone('visible')
                }
              }}
              onDragLeave={() => setDragOverZone(null)}
              onDrop={() => {
                if (draggedTileId) setTileVisibility(draggedTileId, true)
                setDraggedTileId(null)
                setDragOverZone(null)
              }}
              className={`rounded-xl border p-3 transition ${
                dragOverZone === 'visible' ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-950/60'
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">Active Mobile Tiles</span>
                  <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-mono text-emerald-400">
                    {tiles.filter((t) => t.visible).length}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <Pin className="h-3 w-3 text-emerald-400" />
                  {tiles.filter((t) => t.visible && t.isPinned).length}/1 Pinned (Max 1)
                </span>
              </div>

              <div className="divide-y divide-zinc-800">
                {tiles.filter((t) => t.visible).map((tile, idx) => (
                  <TileRow
                    key={tile.id}
                    tile={tile}
                    idx={idx}
                    useCustomLayout={effectiveCustomLayout}
                    isDragOver={dragOverTileId === tile.id}
                    isBeingDragged={draggedTileId === tile.id}
                    onDragStart={(e) => {
                      if (!useCustomLayout) return
                      e.dataTransfer.setData('text/plain', tile.id)
                      setDraggedTileId(tile.id)
                    }}
                    onDragOver={(e) => {
                      if (useCustomLayout) {
                        e.preventDefault()
                        setDragOverTileId(tile.id)
                      }
                    }}
                    onDragLeave={() => setDragOverTileId(null)}
                    onDrop={(e) => {
                      e.stopPropagation()
                      if (draggedTileId && draggedTileId !== tile.id) {
                        const s = tiles.findIndex((t) => t.id === draggedTileId)
                        const d = tiles.findIndex((t) => t.id === tile.id)
                        if (s >= 0 && d >= 0) {
                          setTileVisibility(draggedTileId, true)
                          reorderTiles(s, d)
                        }
                      }
                      setDraggedTileId(null)
                      setDragOverTileId(null)
                    }}
                    onMoveUp={() => moveUp(tiles.findIndex((t) => t.id === tile.id))}
                    onMoveDown={() => moveDown(tiles.findIndex((t) => t.id === tile.id))}
                    onTogglePin={() => togglePin(tile.id)}
                    onHide={() => setTileVisibility(tile.id, false)}
                    onRemove={() => removeTile(tile.id)}
                    isFirst={idx === 0}
                    isLast={idx === tiles.filter((t) => t.visible).length - 1}
                  />
                ))}
              </div>
            </div>

            {/* Hidden Dropzone */}
            <div
              onDragOver={(e) => {
                if (useCustomLayout) {
                  e.preventDefault()
                  setDragOverZone('hidden')
                }
              }}
              onDragLeave={() => setDragOverZone(null)}
              onDrop={() => {
                if (draggedTileId) setTileVisibility(draggedTileId, false)
                setDraggedTileId(null)
                setDragOverZone(null)
              }}
              className={`rounded-xl border border-dashed p-3 transition ${
                dragOverZone === 'hidden' ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-950/40'
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800/60">
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-semibold">
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hidden Tiles ({tiles.filter((t) => !t.visible).length})</span>
                </div>
                <span className="text-[10px] text-zinc-500">Drop here to hide (removes pinned status)</span>
              </div>

              {tiles.filter((t) => !t.visible).length === 0 ? (
                <p className="text-[11px] text-zinc-600 text-center py-2">Drag tiles here or click &quot;Hide&quot; to quarantine tiles from mobile view.</p>
              ) : (
                <div className="space-y-1">
                  {tiles
                    .filter((t) => !t.visible)
                    .map((tile) => (
                      <HiddenTileRow
                        key={tile.id}
                        tile={tile}
                        useCustomLayout={effectiveCustomLayout}
                        onDragStart={(e) => {
                          if (!useCustomLayout) return
                          e.dataTransfer.setData('text/plain', tile.id)
                          setDraggedTileId(tile.id)
                        }}
                        onActivate={() => setTileVisibility(tile.id, true)}
                        onRemove={() => removeTile(tile.id)}
                      />
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

