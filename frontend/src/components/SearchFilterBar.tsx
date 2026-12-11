import { FormEvent, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { EventSearchParams } from '../types';

interface SearchFilterBarProps {
  onSearch: (params: EventSearchParams) => void;
  onReset: () => void;
}

const quickCategories = [
  { value: '', label: 'All', labelHi: 'सभी' },
  { value: 'concert', label: 'Concert', labelHi: 'संगीत' },
  { value: 'conference', label: 'Conference', labelHi: 'सम्मेलन' },
  { value: 'sports', label: 'Sports', labelHi: 'खेल' },
  { value: 'theatre', label: 'Theatre', labelHi: 'नाटक' },
];

export function SearchFilterBar({ onSearch, onReset }: SearchFilterBarProps) {
  const [filters, setFilters] = useState<EventSearchParams>({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleCategoryPill = (categoryValue: string) => {
    const next = { ...filters, category: categoryValue };
    setFilters(next);
    if (
      !next.name &&
      !next.venue &&
      !next.category &&
      !next.startDate &&
      !next.endDate &&
      !next.minPrice &&
      !next.maxPrice
    ) {
      onReset();
    } else {
      onSearch(next);
    }
  };

  const handleClear = () => {
    setFilters({
      name: '',
      venue: '',
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
    });
    onReset();
  };

  const inputClass =
    'w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder-zinc-400 transition focus:border-blue-600 focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[3px_3px_0px_0px_rgba(9,9,11,0.05)]"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {quickCategories.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.value || 'all'}
                type="button"
                onClick={() => handleCategoryPill(cat.value)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-zinc-950 bg-blue-600 text-white shadow-[1.5px_1.5px_0px_0px_#09090B]'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400'
                }`}
              >
                <span>{cat.label}</span>
                <span className="font-hindi text-[10px] opacity-80">· {cat.labelHi}</span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
          <SlidersHorizontal className="h-3 w-3" />
          GET /api/events/search
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          placeholder="Search event name..."
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className={inputClass}
        />
        <input
          type="text"
          placeholder="Filter by venue..."
          value={filters.venue}
          onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          className={inputClass}
        />
        <select
          aria-label="Category"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className={inputClass}
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            className={inputClass}
          />
          <input
            type="number"
            min={0}
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-500">
          <span>FROM:</span>
          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
          />
          <span>TO:</span>
          <input
            type="date"
            aria-label="End date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-950 bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-[2px_2px_0px_0px_#09090B] transition hover:bg-blue-700"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
