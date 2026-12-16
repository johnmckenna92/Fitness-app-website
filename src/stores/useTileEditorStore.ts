import { create } from 'zustand'
import { isAddonSuiteActive } from '../components/marketplace/addonCatalog'

export interface TileConfig {
  id: string
  type: string
  title: string
  description?: string
  order: number
  visible: boolean
  isPinned: boolean
  props: Record<string, unknown>
  requiredAddon?: string
}

export const CATALOG_TILES: Omit<TileConfig, 'order' | 'isPinned' | 'visible'>[] = [
  {
    id: 'today_overview',
    type: 'TodayOverviewWidget',
    title: 'Today Overview (Unified)',
    description: 'Compact 7-day strip, calorie ring, macro bars, steps, and body weight telemetry above the fold.',
    props: {},
  },
  {
    id: 'day_selector',
    type: 'DaySelectorWidget',
    title: '7-Day History Selector',
    description: 'Sticky 7-day pill carousel with date pagination for reviewing historical logs.',
    props: { windowDays: 7, sticky: true, allowFutureDays: false },
  },
  {
    id: 'macros_summary',
    type: 'MacrosWidget',
    title: 'Daily Macro Targets & Adherence',
    description: 'Balance-style calorie arc with horizontal protein, carbs, and fat progress bars.',
    props: { showRemaining: true, variant: 'ring' },
  },
  {
    id: 'coach_insight',
    type: 'CoachInsightWidget',
    title: 'Intelligent Coach & Smart Swap',
    description: 'Proactive daily macro gap insights with 1-tap Smart Swap and Coach Chat access.',
    props: { showQuickSwap: true, compact: false },
    requiredAddon: 'coach_automation',
  },
  {
    id: 'meal_breakdown',
    type: 'MealBreakdownWidget',
    title: 'Daily Meal Breakdown',
    description: 'Collapsible accordion with Breakfast, Lunch, Dinner, and Snack subtotals and compliance badges.',
    props: { defaultExpanded: false, showRagBadges: true },
  },
  {
    id: 'weight_progress',
    type: 'WeightProgressWidget',
    title: 'Body Weight Progress',
    description: 'Displays current weight in preferred units with 1-tap quick logging.',
    props: { showDelta: true },
  },
  {
    id: 'steps_rag_card',
    type: 'StepsRAGWidget',
    title: 'Daily Steps (RAG Health Status)',
    description: 'Zero-storage telemetry displaying green, amber, or red compliance status.',
    props: { colorScheme: 'traffic' },
  },
  {
    id: 'cooking_mode_banner',
    type: 'CookingModeBanner',
    title: 'Interactive Hands-Free Cooking Mode',
    description: 'Keep-awake step-by-step kitchen assistant for scheduled meals.',
    props: { autoWakeLock: true },
    requiredAddon: 'smart_kitchen',
  },
  {
    id: 'recent_meals',
    type: 'RecentMealsWidget',
    title: 'Recent Verified Meal Logs',
    description: 'Snapshot of the latest client entries with timestamp and macro breakdown.',
    props: { maxItems: 4 },
  },
  {
    id: 'weekly_review',
    type: 'WeeklyReviewWidget',
    title: 'Weekly Review Summary',
    description: '7-day adherence, macro consistency, and coaching check-in digest.',
    props: {},
  },
  {
    id: 'active_shop',
    type: 'ActiveShopWidget',
    title: 'Active Shopping List',
    description: 'Quick-access snapshot of consolidated weekly grocery items.',
    props: { compact: true },
  },
  {
    id: 'meet_coach',
    type: 'MeetCoachWidget',
    title: 'Meet Your Coach',
    description: 'Coach profile card, credentials, and direct support channel for linked clients.',
    props: {},
  },
  {
    id: 'coach_notes_pin',
    type: 'NotesFromCoachWidget',
    title: 'Coach Focus & Protocol Directives',
    description: 'Pinned notes and weekly directives from the supervising personal trainer.',
    props: { highlightFirst: true },
  },
]
export const DEFAULT_MOBILE_LAYOUT: TileConfig[] = [
  {
    id: 'day_selector',
    type: 'DaySelectorWidget',
    title: '7-Day History Selector',
    order: 0,
    visible: true,
    isPinned: true,
    props: { windowDays: 7, sticky: true, allowFutureDays: false },
  },
  {
    id: 'macros_summary',
    type: 'MacrosWidget',
    title: 'Daily Macro Targets & Adherence',
    order: 1,
    visible: true,
    isPinned: false,
    props: { showRemaining: true, variant: 'ring' },
  },
  {
    id: 'coach_insight',
    type: 'CoachInsightWidget',
    title: 'Intelligent Coach & Smart Swap',
    order: 2,
    visible: true,
    isPinned: false,
    props: { showQuickSwap: true, compact: false },
    requiredAddon: 'coach_automation',
  },
  {
    id: 'meal_breakdown',
    type: 'MealBreakdownWidget',
    title: 'Daily Meal Breakdown',
    order: 3,
    visible: true,
    isPinned: false,
    props: { defaultExpanded: false, showRagBadges: true },
  },
  {
    id: 'weight_progress',
    type: 'WeightProgressWidget',
    title: 'Body Weight Progress',
    order: 4,
    visible: true,
    isPinned: false,
    props: { showDelta: true },
  },
  {
    id: 'steps_rag_card',
    type: 'StepsRAGWidget',
    title: 'Daily Steps (RAG Health Status)',
    order: 5,
    visible: true,
    isPinned: false,
    props: { colorScheme: 'traffic' },
  },
  {
    id: 'cooking_mode_banner',
    type: 'CookingModeBanner',
    title: 'Interactive Hands-Free Cooking Mode',
    order: 6,
    visible: true,
    isPinned: false,
    props: { autoWakeLock: true },
    requiredAddon: 'smart_kitchen',
  },
]

interface TileEditorState {
  tiles: TileConfig[]
  catalog: typeof CATALOG_TILES
  activeAddons: string[]
  isDirty: boolean
  isSaving: boolean
  selectedTileId: string | null

  initialize: (existingLayout: TileConfig[] | null, activeAddons?: string[]) => void
  moveUp: (index: number) => void
  moveDown: (index: number) => void
  reorderTiles: (sourceIndex: number, destinationIndex: number) => void
  setTileVisibility: (tileId: string, visible: boolean) => void
  togglePin: (tileId: string) => void
  toggleVisibility: (tileId: string) => void
  addTile: (catalogId: string) => void
  removeTile: (tileId: string) => void
  resetToDefault: () => void
  setSaving: (saving: boolean) => void
  setDirty: (dirty: boolean) => void
  setSelectedTileId: (id: string | null) => void
}

export const useTileEditorStore = create<TileEditorState>((set, get) => ({
  tiles: DEFAULT_MOBILE_LAYOUT,
  catalog: CATALOG_TILES,
  activeAddons: [],
  isDirty: false,
  isSaving: false,
  selectedTileId: null,

  initialize: (existingLayout, activeAddons = []) => {
    const filteredCatalog = CATALOG_TILES.filter(
      (c) => !c.requiredAddon || isAddonSuiteActive(activeAddons, c.requiredAddon)
    )

    if (existingLayout && Array.isArray(existingLayout) && existingLayout.length > 0) {
      const validTypes = new Set(CATALOG_TILES.map((c) => c.type))
      const hydrated = existingLayout
        .filter((tile) => validTypes.has(tile.type))
        .map((tile, idx) => {
          const found = CATALOG_TILES.find((c) => c.id === tile.id || c.type === tile.type)
          return {
            ...tile,
            title: tile.title || found?.title || tile.id,
            description: tile.description || found?.description,
            order: typeof tile.order === 'number' ? tile.order : idx,
            isPinned: !!tile.isPinned,
            visible: tile.visible !== false,
            props: tile.props || {},
            requiredAddon: tile.requiredAddon || found?.requiredAddon,
          }
        })
        .filter((t) => !t.requiredAddon || isAddonSuiteActive(activeAddons, t.requiredAddon))
      hydrated.sort((a, b) => a.order - b.order)
      set({ tiles: hydrated, catalog: filteredCatalog, activeAddons, isDirty: false, selectedTileId: null })
    } else {
      const filteredDefault = DEFAULT_MOBILE_LAYOUT.filter(
        (t) => !t.requiredAddon || isAddonSuiteActive(activeAddons, t.requiredAddon)
      ).map((tile) => {
        const found = CATALOG_TILES.find((c) => c.id === tile.id || c.type === tile.type)
        return {
          ...tile,
          description: tile.description || found?.description,
        }
      })
      set({ tiles: filteredDefault, catalog: filteredCatalog, activeAddons, isDirty: false, selectedTileId: null })
    }
  },

  moveUp: (index: number) => {
    const { tiles } = get()
    if (index <= 0 || index >= tiles.length) return
    const newTiles = [...tiles]
    const temp = newTiles[index - 1]
    newTiles[index - 1] = newTiles[index]
    newTiles[index] = temp
    const reordered = newTiles.map((t, idx) => ({ ...t, order: idx }))
    set({ tiles: reordered, isDirty: true })
  },

  moveDown: (index: number) => {
    const { tiles } = get()
    if (index < 0 || index >= tiles.length - 1) return
    const newTiles = [...tiles]
    const temp = newTiles[index + 1]
    newTiles[index + 1] = newTiles[index]
    newTiles[index] = temp
    const reordered = newTiles.map((t, idx) => ({ ...t, order: idx }))
    set({ tiles: reordered, isDirty: true })
  },

  reorderTiles: (sourceIndex: number, destinationIndex: number) => {
    const { tiles } = get()
    if (sourceIndex === destinationIndex || sourceIndex < 0 || destinationIndex < 0) return
    const cloned = [...tiles]
    const [moved] = cloned.splice(sourceIndex, 1)
    if (!moved) return
    cloned.splice(destinationIndex, 0, moved)
    const reordered = cloned.map((t, idx) => ({ ...t, order: idx }))
    set({ tiles: reordered, isDirty: true })
  },

  setTileVisibility: (tileId: string, visible: boolean) => {
    const { tiles } = get()
    const updated = tiles.map((t) => {
      if (t.id === tileId) {
        return {
          ...t,
          visible,
          // Rule: If moved to a "Hidden" state, automatically remove its pinned status
          isPinned: visible ? t.isPinned : false,
        }
      }
      return t
    })
    set({ tiles: updated, isDirty: true })
  },

  togglePin: (tileId: string) => {
    const { tiles } = get()
    const target = tiles.find((t) => t.id === tileId)
    if (!target) return
    const willBePinned = !target.isPinned

    // Rule: Hidden tiles cannot be pinned
    if (willBePinned && !target.visible) return

    // Rule: Limit the layout to a MAXIMUM of 1 pinned tile
    const updated = tiles.map((t) => {
      if (t.id === tileId) {
        return { ...t, isPinned: willBePinned }
      }
      if (willBePinned) {
        return { ...t, isPinned: false }
      }
      return t
    })

    const pinned = updated.filter((t) => t.isPinned)
    const unpinned = updated.filter((t) => !t.isPinned)
    const combined = [...pinned, ...unpinned].map((t, idx) => ({ ...t, order: idx }))
    set({ tiles: combined, isDirty: true })
  },

  toggleVisibility: (tileId: string) => {
    const { tiles } = get()
    const updated = tiles.map((t) => {
      if (t.id === tileId) {
        const nextVisible = !t.visible
        // Rule: If moved to a "Hidden" state/column, automatically remove its pinned status
        return {
          ...t,
          visible: nextVisible,
          isPinned: nextVisible ? t.isPinned : false,
        }
      }
      return t
    })
    set({ tiles: updated, isDirty: true })
  },

  addTile: (catalogId: string) => {
    const { tiles, catalog } = get()
    if (tiles.some((t) => t.id === catalogId)) return
    const catalogItem = catalog.find((c) => c.id === catalogId)
    if (!catalogItem) return

    const newTile: TileConfig = {
      ...catalogItem,
      order: tiles.length,
      visible: true,
      isPinned: false,
    }
    set({ tiles: [...tiles, newTile], isDirty: true })
  },

  removeTile: (tileId: string) => {
    const { tiles } = get()
    const filtered = tiles.filter((t) => t.id !== tileId).map((t, idx) => ({ ...t, order: idx }))
    set({ tiles: filtered, isDirty: true })
  },

  resetToDefault: () => {
    const { activeAddons } = get()
    const filteredDefault = DEFAULT_MOBILE_LAYOUT.filter(
      (t) => !t.requiredAddon || isAddonSuiteActive(activeAddons, t.requiredAddon)
    ).map((tile) => {
      const found = CATALOG_TILES.find((c) => c.id === tile.id || c.type === tile.type)
      return {
        ...tile,
        description: tile.description || found?.description,
      }
    })
    set({ tiles: filteredDefault, isDirty: true })
  },

  setSaving: (saving: boolean) => set({ isSaving: saving }),
  setDirty: (dirty: boolean) => set({ isDirty: dirty }),
  setSelectedTileId: (id: string | null) => set({ selectedTileId: id }),
}))

