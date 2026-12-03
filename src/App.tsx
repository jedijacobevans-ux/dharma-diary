import { useState } from 'react'
import EmptyState from './components/EmptyState'
import FavouritesFilter from './components/FavouritesFilter'
import GroupByToggle from './components/GroupByToggle'
import GroupList from './components/GroupList'
import Header from './components/Header'
import ItemDialog from './components/ItemDialog'
import ItemFormDialog from './components/ItemFormDialog'
import SearchBox from './components/SearchBox'
import SearchResults from './components/SearchResults'
import SearchScope, { type Scope } from './components/SearchScope'
import Tabs, { type Section, type ViewTab } from './components/Tabs'
import Timer from './components/Timer'
import { downloadBackup, parseBackup } from './backup'
import Footer from './components/Footer'
import ImportDialog, { type ImportState } from './components/ImportDialog'
import { groupItems, groupOf, teacherNames, type GroupBy } from './grouping'
import { withEmbedFields } from './links'
import { searchItems } from './search'
import { loadLibrary, saveLibrary, storageAvailable } from './storage'
import type { Item, LibraryData, Tradition } from './types'

/**
 * Brings each link's stored player type and thumbnail up to date with its
 * URL. Returns the same library object if nothing needed changing.
 */
function withFreshEmbeds(library: LibraryData): LibraryData {
  let changed = false
  const items = library.items.map((item) => {
    if (item.kind !== 'link') return item
    const updated = withEmbedFields(item)
    if (updated !== item) changed = true
    return updated
  })
  return changed ? { ...library, items } : library
}

/** Loads the library, refreshing link details saved by older versions. */
function loadWithFreshEmbeds(): LibraryData {
  const library = loadLibrary()
  const fresh = withFreshEmbeds(library)
  if (fresh !== library) {
    try {
      saveLibrary(fresh)
    } catch {
      // Not saved now; the same update will be tried on the next visit.
    }
  }
  return fresh
}

const plural = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`

const TAB_LABELS: Record<ViewTab, string> = {
  practice: 'Practice',
  theory: 'Theory',
}

/** Which panel, if any, is open over the page. */
type OpenDialog =
  | { kind: 'add' }
  | { kind: 'view'; itemId: string }
  | { kind: 'edit'; itemId: string }
  | null

export default function App() {
  const [library, setLibrary] = useState<LibraryData>(loadWithFreshEmbeds)
  const [canSave] = useState(storageAvailable)
  const [tab, setTab] = useState<ViewTab>('practice')
  // The Timer tab covers the library; `tab` remembers which library tab to return to.
  const [showTimer, setShowTimer] = useState(false)
  // Time left in a sit under way, for the Timer tab's label.
  const [timerClock, setTimerClock] = useState<string | null>(null)
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const [groupBy, setGroupBy] = useState<GroupBy>('teacher')
  // Keys of the groups currently expanded. Everything starts collapsed.
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [query, setQuery] = useState('')
  const [favouritesOnly, setFavouritesOnly] = useState(false)
  // Where search looks; stays as chosen between searches.
  const [scope, setScope] = useState<Scope>('all')
  // Import: the checked backup waiting for confirmation, and the panel state.
  const [pendingImport, setPendingImport] = useState<LibraryData | null>(null)
  const [importState, setImportState] = useState<ImportState | null>(null)
  const [backupStatus, setBackupStatus] = useState<string | null>(null)

  function handleExport() {
    downloadBackup(library)
    setBackupStatus(`Exported ${plural(library.items.length)}.`)
  }

  async function handleImportFile(file: File) {
    setBackupStatus(null)
    let text: string
    try {
      text = await file.text()
    } catch {
      setImportState({ kind: 'error', message: 'That file couldn’t be opened.' })
      return
    }
    const result = parseBackup(text)
    if (!result.ok) {
      setImportState({ kind: 'error', message: result.message })
      return
    }
    setPendingImport(result.library)
    setImportState({
      kind: 'confirm',
      fileName: file.name,
      currentCount: library.items.length,
      incomingCount: result.library.items.length,
    })
  }

  function confirmImport() {
    if (!pendingImport) return
    if (!commit(withFreshEmbeds(pendingImport))) return
    // Start the page fresh with the imported library.
    setImportState(null)
    setPendingImport(null)
    setDialog(null)
    setExpanded(new Set())
    setQuery('')
    setFavouritesOnly(false)
    setBackupStatus(`Imported ${plural(pendingImport.items.length)}.`)
  }

  function toggleGroup(key: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function traditionName(id: string | null): string {
    if (id === null) return 'Unspecified'
    return library.traditions.find((t) => t.id === id)?.name ?? 'Unspecified'
  }

  /** Saves a changed library. Returns false (and says so) if the browser refuses. */
  function commit(next: LibraryData): boolean {
    try {
      saveLibrary(next)
    } catch {
      window.alert(
        'The browser wouldn’t save your change. Its storage may be full or turned off for this site.',
      )
      return false
    }
    setLibrary(next)
    return true
  }

  /**
   * Keeps an added or edited item in view: switches tab if it no longer
   * belongs to this one, and opens its group (under both groupings).
   */
  function reveal(item: Item, traditions: Tradition[]) {
    setShowTimer(false)
    if (item.tab !== 'both' && item.tab !== tab) setTab(item.tab)
    setExpanded((current) =>
      new Set(current)
        .add(groupOf(item, 'teacher', traditions).key)
        .add(groupOf(item, 'tradition', traditions).key),
    )
  }

  // A tradition added in the form is saved together with its item.
  function handleAdd(item: Item, newTraditions: Tradition[]) {
    const traditions = [...library.traditions, ...newTraditions]
    if (!commit({ ...library, traditions, items: [...library.items, item] }))
      return
    setDialog(null)
    reveal(item, traditions)
  }

  function handleEdit(updated: Item, newTraditions: Tradition[]) {
    const traditions = [...library.traditions, ...newTraditions]
    const items = library.items.map((i) => (i.id === updated.id ? updated : i))
    if (!commit({ ...library, traditions, items })) return
    setDialog({ kind: 'view', itemId: updated.id })
    reveal(updated, traditions)
  }

  function handleDelete(itemId: string) {
    const items = library.items.filter((i) => i.id !== itemId)
    if (!commit({ ...library, items })) return
    setDialog(null)
  }

  function handleToggleFavourite(itemId: string) {
    const now = new Date().toISOString()
    const items = library.items.map((i) =>
      i.id === itemId ? { ...i, favourite: !i.favourite, updatedAt: now } : i,
    )
    commit({ ...library, items })
  }

  /** Turning the filter on opens every group that has a favourite in it. */
  function handleFavouritesFilter(on: boolean) {
    setFavouritesOnly(on)
    if (!on) return
    const favourites = library.items.filter((i) => i.favourite)
    setExpanded((current) => {
      const next = new Set(current)
      for (const item of favourites) {
        next.add(groupOf(item, 'teacher', library.traditions).key)
        next.add(groupOf(item, 'tradition', library.traditions).key)
      }
      return next
    })
  }

  /** Choosing a tab while searching clears the search and shows that tab. */
  function handleTab(next: Section) {
    if (next === 'timer') {
      setShowTimer(true)
    } else {
      setTab(next)
      setShowTimer(false)
    }
    setQuery('')
  }

  const openItemDialog = (item: Item) =>
    setDialog({ kind: 'view', itemId: item.id })
  const toggleFavourite = (item: Item) => handleToggleFavourite(item.id)
  const keepItem = (item: Item) => !favouritesOnly || item.favourite

  const searching = query.trim() !== ''

  // Items marked "both" appear in both tabs.
  const tabItems = library.items.filter(
    (item) => item.tab === tab || item.tab === 'both',
  )
  const shownItems = tabItems.filter(keepItem)
  const groups = groupItems(shownItems, groupBy, library.traditions)
  const results = searching
    ? searchItems(library.items, query, library.traditions).filter(
        (item) =>
          keepItem(item) &&
          (scope === 'all' || item.tab === scope || item.tab === 'both'),
      )
    : []

  const openItem =
    dialog && dialog.kind !== 'add'
      ? library.items.find((i) => i.id === dialog.itemId)
      : undefined

  function renderMain() {
    if (searching) {
      const where = scope === 'all' ? '' : ` in ${TAB_LABELS[scope]}`
      return (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-faint" role="status">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </p>
            <SearchScope value={scope} onChange={setScope} />
          </div>
          {results.length > 0 ? (
            <SearchResults
              items={results}
              traditionName={traditionName}
              onOpenItem={openItemDialog}
              onToggleFavourite={toggleFavourite}
            />
          ) : (
            <EmptyState title="No matches">
              Nothing {favouritesOnly ? 'among your favourites ' : ''}
              {where ? `${where.trim()} ` : ''}matches “{query.trim()}”.
            </EmptyState>
          )}
        </>
      )
    }
    if (tabItems.length === 0) {
      return (
        <EmptyState title={`Nothing in ${TAB_LABELS[tab]} yet`}>
          Use <span className="text-ink">Add</span> to save a meditation, a
          talk, or a few words of your own.
        </EmptyState>
      )
    }
    if (shownItems.length === 0) {
      return (
        <EmptyState title={`No favourites in ${TAB_LABELS[tab]} yet`}>
          Click the star on any item to add it here.
        </EmptyState>
      )
    }
    return (
      <GroupList
        groups={groups}
        groupBy={groupBy}
        expanded={expanded}
        onToggle={toggleGroup}
        traditionName={traditionName}
        onOpenItem={openItemDialog}
        onToggleFavourite={toggleFavourite}
      />
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-8 py-14">
      <Header onAdd={() => setDialog({ kind: 'add' })} />

      {!canSave && (
        <p
          role="alert"
          className="mt-8 rounded-2xl border border-accent/40 bg-surface px-5 py-4 text-sm leading-relaxed text-accent-strong"
        >
          This browser is blocking site storage, so nothing you add can be
          saved. Allow site data for this page in your browser’s privacy
          settings, then reload.
        </p>
      )}

      <div className="mt-10">
        <SearchBox value={query} onChange={setQuery} />
      </div>

      <nav className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className={searching ? 'opacity-50' : ''}>
          <Tabs
            active={showTimer ? 'timer' : tab}
            onChange={handleTab}
            timerClock={timerClock}
          />
        </div>
        {(!showTimer || searching) && (
          <div className="flex items-center gap-4">
            <FavouritesFilter
              active={favouritesOnly}
              onChange={handleFavouritesFilter}
            />
            {!searching && (
              <GroupByToggle value={groupBy} onChange={setGroupBy} />
            )}
          </div>
        )}
      </nav>

      <main className="mt-8">
        {(!showTimer || searching) && renderMain()}
        {/* Always mounted, so a sit keeps running on the other tabs. */}
        <Timer hidden={!showTimer || searching} onClockChange={setTimerClock} />
      </main>

      <Footer
        onExport={handleExport}
        onImport={handleImportFile}
        status={backupStatus}
      />

      {importState && (
        <ImportDialog
          state={importState}
          onConfirm={confirmImport}
          onExportFirst={handleExport}
          onClose={() => {
            setImportState(null)
            setPendingImport(null)
          }}
        />
      )}

      {dialog?.kind === 'add' && (
        <ItemFormDialog
          traditions={library.traditions}
          teachers={teacherNames(library.items)}
          defaultTab={tab}
          onSave={handleAdd}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.kind === 'view' && openItem && (
        <ItemDialog
          item={openItem}
          traditionName={traditionName(openItem.traditionId)}
          onEdit={() => setDialog({ kind: 'edit', itemId: openItem.id })}
          onToggleFavourite={() => handleToggleFavourite(openItem.id)}
          onDelete={() => handleDelete(openItem.id)}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.kind === 'edit' && openItem && (
        <ItemFormDialog
          traditions={library.traditions}
          // Leave this item out, so its own old spelling can be corrected.
          teachers={teacherNames(
            library.items.filter((i) => i.id !== openItem.id),
          )}
          defaultTab={openItem.tab}
          initial={openItem}
          onSave={handleEdit}
          // Cancelling an edit goes back to the item's details.
          onClose={() => setDialog({ kind: 'view', itemId: openItem.id })}
        />
      )}
    </div>
  )
}
