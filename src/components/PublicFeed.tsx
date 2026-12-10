import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock, Lock, MapPin, Search } from 'lucide-react';
import { ItemCategory, PublicItemDTO } from '../schemas/itemSchemas';

interface PublicFeedProps {
  items: PublicItemDTO[];
  onSelectForVerification: (item: PublicItemDTO) => void;
}

const FILTER_TABS: Array<{ value: 'all' | ItemCategory; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'smartphone', label: 'Smartphones' },
  { value: 'wallet', label: 'Wallets' },
  { value: 'keys', label: 'Keys' },
  { value: 'charger', label: 'Chargers' },
  { value: 'id_card', label: 'ID Cards' },
  { value: 'earbuds', label: 'Earbuds' },
];

function formatRelativeHours(timestamp: number): string {
  const hrs = Math.max(1, Math.round((Date.now() - timestamp) / 3600000));
  return `${hrs}h ago`;
}

export function PublicFeed({ items, onSelectForVerification }: PublicFeedProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ItemCategory>('all');

  const filtered = items.filter((item) => {
    if (item.reportType !== 'FOUND') return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.colorTags.some((c) => c.includes(q))
    );
  });

  return (
    <section aria-labelledby="vault-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="vault-heading" className="text-xl font-bold text-white">
            Public Blind Vault ({filtered.length} Found Items)
          </h2>
          <p className="text-xs text-slate-400">
            All photos are Canvas-blurred &amp; secret clues are stripped via{' '}
            <code className="text-amber-300">toPublicItemDTO()</code>.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="vault-search" className="sr-only">
            Search found items
          </label>
          <input
            id="vault-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items or colors..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/85 border border-white/10 text-xs text-white placeholder:text-slate-500"
          />
        </div>
      </div>

      <div role="tablist" aria-label="Filter vault by category" className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={categoryFilter === tab.value}
            onClick={() => setCategoryFilter(tab.value)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              categoryFilter === tab.value
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : idx * 0.04 }}
            className="bg-slate-900/85 backdrop-blur-md border border-white/10 hover:border-amber-400/40 rounded-2xl p-4 flex flex-col justify-between gap-4 shadow-lg shadow-black/25 transition-colors"
          >
            <div className="space-y-3">
              <div className="relative h-40 w-full rounded-xl overflow-hidden bg-slate-950 border border-white/10">
                {item.blurredImageUrl ? (
                  <img
                    src={item.blurredImageUrl}
                    alt={`Blurred preview of ${item.title}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-slate-600 text-xs">
                    No Image
                  </div>
                )}
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-950/85 text-amber-300 border border-white/10 inline-flex items-center gap-1">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  {item.status === 'CLAIMED' ? 'Claimed' : 'PII Protected'}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-sky-400" aria-hidden="true" />
                    {item.coordinates.label ?? 'Campus'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-amber-400" aria-hidden="true" />
                    {formatRelativeHours(item.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-2 line-clamp-2">{item.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex flex-wrap gap-1">
                {item.colorTags.slice(0, 3).map((color) => (
                  <span
                    key={color}
                    className="px-2 py-0.5 rounded-md bg-slate-950 border border-white/10 text-[10px] text-slate-300 capitalize"
                  >
                    {color}
                  </span>
                ))}
              </div>
              <button
                type="button"
                disabled={item.status === 'CLAIMED'}
                onClick={() => onSelectForVerification(item)}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-semibold transition-colors"
              >
                {item.status === 'CLAIMED' ? 'Recovered' : 'Verify Ownership'}
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
