export type AddonIcon =
  | 'scanner'
  | 'importer'
  | 'cooking'
  | 'planner'
  | 'grocery'
  | 'editor'
  | 'telemetry'
  | 'push'
  | 'seats'
  | 'blueprint'
  | 'dynamic_activity'

export interface MarketplaceAddon {
  key: string
  title: string
  description: string
  priceMonthly: string
  priceId: string
  inheritedFeature: string
  icon: AddonIcon
}

export const ADDON_CATALOG: MarketplaceAddon[] = [
  {
    key: 'adaptive_training_blueprint',
    title: 'Adaptive Training Blueprint',
    description: 'Auto-detects client training days from on-device wearable activity without manual scheduling.',
    priceMonthly: '£9.99/mo',
    priceId: 'price_adaptive_training_blueprint',
    inheritedFeature: 'Athletes automatically receive adaptive training-day macro adjustments based on their verified sessions.',
    icon: 'blueprint',
  },
  {
    key: 'dynamic_activity_level',
    title: 'Dynamic Activity Level',
    description: 'Dynamically scales daily calorie and carbohydrate targets from 7-day rolling activity without overwriting coach baselines.',
    priceMonthly: '£14.99/mo',
    priceId: 'price_dynamic_activity_level',
    inheritedFeature: 'Athletes benefit from responsive 7-day activity scaling computed privately on their device.',
    icon: 'dynamic_activity',
  },
  {
    key: 'smart_label_scanner',
    title: 'Smart Label Scanner',
    description: 'Instantly decode nutritional information from food labels with intelligent document scanning.',
    priceMonthly: '£12.99/mo',
    priceId: 'price_smart_label_scanner',
    inheritedFeature: 'Clients can effortlessly scan physical food labels for rapid macro logging.',
    icon: 'scanner',
  },
  {
    key: 'intelligent_coach_chat',
    title: 'Intelligent Coach Chat',
    description: '24/7 automated protocol assistance and meal adjustments tailored to client targets.',
    priceMonthly: '£19.99/mo',
    priceId: 'price_intelligent_coach_chat',
    inheritedFeature: 'Athletes get intelligent 24/7 nutrition guidance without increasing trainer workload.',
    icon: 'planner',
  },
  {
    key: 'web_recipe_importer',
    title: 'Web Recipe Importer',
    description: 'Import and normalise any recipe from web URLs with automatic ingredient matching.',
    priceMonthly: '£14.99/mo',
    priceId: 'price_web_recipe_importer',
    inheritedFeature: 'Clients can paste recipe URLs to automatically calculate macros and log meals.',
    icon: 'importer',
  },
  {
    key: 'cooking_mode',
    title: 'Hands-Free Cooking Mode',
    description: 'Step-by-step interactive cooking assistant with keep-awake display lock and preparation timer guidance.',
    priceMonthly: '£9.99/mo',
    priceId: 'price_cooking_mode',
    inheritedFeature: 'Athletes get screen wake-lock interactive cooking flows directly inside their prescribed daily meal detail.',
    icon: 'cooking',
  },
  {
    key: 'ai_meal_planner',
    title: 'Dynamic Meal Planner',
    description: 'Automated weekly meal curation dynamically adjusting to macro variances and UK food ingredient availability.',
    priceMonthly: '£19.99/mo',
    priceId: 'price_ai_meal_planner',
    inheritedFeature: 'Athletes receive personalised alternative recipe swaps that match their exact remaining macronutrient targets.',
    icon: 'planner',
  },
  {
    key: 'grocery_analytics',
    title: 'Grocery Analytics',
    description: 'Cost-optimisation and macro-efficiency breakdown for weekly shopping lists.',
    priceMonthly: '£14.99/mo',
    priceId: 'price_grocery_analytics',
    inheritedFeature: 'Clients see price-per-protein metrics and smart substitution alerts while shopping.',
    icon: 'grocery',
  },
  {
    key: 'bespoke_tile_editor',
    title: 'Bespoke Tile Editor',
    description: 'Design custom mobile home screen layouts for your clients with personalized tiles and branding.',
    priceMonthly: '£24.99/mo',
    priceId: 'price_bespoke_tile_editor',
    inheritedFeature: 'Clients experience a tailored mobile app home screen designed exclusively by you.',
    icon: 'editor',
  },
  {
    key: 'telemetry_flags',
    title: 'Telemetry Flags',
    description: 'Advanced real-time alerts for client adherence, RAG status changes, and macro variances.',
    priceMonthly: '£19.99/mo',
    priceId: 'price_telemetry_flags',
    inheritedFeature: 'Clients benefit from proactive coaching interventions based on real-time biometric and logging data.',
    icon: 'telemetry',
  },
  {
    key: 'push_triggers',
    title: 'Push Triggers',
    description: 'Automated push notification sequences for check-ins, hydration reminders, and habit tracking.',
    priceMonthly: '£9.99/mo',
    priceId: 'price_push_triggers',
    inheritedFeature: 'Clients receive timely, contextual reminders directly to their mobile lock screens.',
    icon: 'push',
  },
  {
    key: 'client_seats_5',
    title: '+5 Client Seats',
    description: 'Expand your coaching roster capacity by 5 additional active athlete seats.',
    priceMonthly: '£29.99/mo',
    priceId: 'price_client_seats_5',
    inheritedFeature: 'Grants access to 5 more clients with full inheritance of your active feature modules.',
    icon: 'seats',
  },
  {
    key: 'client_seats_10',
    title: '+10 Client Seats',
    description: 'Expand your coaching roster capacity by 10 additional active athlete seats at a discount.',
    priceMonthly: '£49.99/mo',
    priceId: 'price_client_seats_10',
    inheritedFeature: 'Grants access to 10 more clients with full inheritance of your active feature modules.',
    icon: 'seats',
  },
  {
    key: 'client_seats_unlimited',
    title: 'Unlimited Roster',
    description: 'Uncapped active athlete seats for high-volume coaching teams and studios.',
    priceMonthly: '£99.99/mo',
    priceId: 'price_client_seats_unlimited',
    inheritedFeature: 'Grants unlimited client seats with full inheritance of your active feature modules.',
    icon: 'seats',
  },
]


