// The app's data model, as defined in SPEC.md section 3.

export type Tab = 'practice' | 'theory' | 'both'

export interface Tradition {
  id: string
  name: string
  createdAt: string // ISO timestamp
}

interface BaseItem {
  id: string
  title: string
  tab: Tab
  teacher: string // "Unknown", "Me", or a name
  traditionId: string | null // null = "Unspecified"
  favourite: boolean
  createdAt: string // ISO timestamp
  updatedAt: string // ISO timestamp
}

export interface LinkItem extends BaseItem {
  kind: 'link'
  url: string
  embed: 'youtube' | 'soundcloud' | 'audio' | 'none'
  thumbnailUrl?: string
  notes: string
}

export interface TextItem extends BaseItem {
  kind: 'text'
  body: string
}

export type Item = LinkItem | TextItem

export interface LibraryData {
  schemaVersion: 1
  items: Item[]
  traditions: Tradition[]
}
