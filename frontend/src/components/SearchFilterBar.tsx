import { FormEvent, useState } from 'react';
import { MapPin, RotateCcw, Search } from 'lucide-react';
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

const quickCities = ['', 'Pune', 'Mumbai', 'Ahmedabad', 'Bengaluru', 'Jaipur'];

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

  const triggerFilter = (next: EventSearchParams) => {
    setFilters(next);
    const hasAny = Object.values(next).some((v) => v !== undefined && v !== '');
    if (hasAny) {
      onSearch(next);
    } else {
      onReset();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(filters);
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

  const labelClass =
    'mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500';
  const inputClass =
    'w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder-zinc-400 transition focus:border-blue-600 focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[3px_3px_0px_0px_rgba(9,9,11,0.04)] sm:p-5"
    >
      {/* Category & City Quick Chips */}
      <div className="mb-4 flex flex-col gap-2.5 border-b border-zinc-100 pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {quickCategories.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.value || 'all'}
                type="button"
                onClick={() => triggerFilter({ ...filters, category: cat.value })}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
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

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 pr-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            <MapPin className="h-3 w-3 text-blue-600" />
            City:
          </span>
          {quickCities.map((city) => {
            const active = (filters.venue ?? '') === city;
            return (
              <button
                key={city || 'all-cities'}
                type="button"
                onClick={() => triggerFilter({ ...filters, venue: city })}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-blue-400'
                }`}
              >
                {city || 'All Cities'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Explicit Labeled Filter Inputs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="search-name" className={labelClass}>
            Event Name
          </label>
          <input
            id="search-name"
            type="text"
            placeholder="Search event name..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="search-venue" className={labelClass}>
            Venue / City
          </label>
          <input
            id="search-venue"
            type="text"
            placeholder="Filter by venue..."
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="search-category" className={labelClass}>
            Category
          </label>
          <select
            id="search-category"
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
        </div>
        <div>
          <span className={labelClass}>Price Range (₹)</span>
          <div className="flex gap-2">
            <input
              aria-label="Minimum price"
              type="number"
              min={0}
              placeholder="Min ₹"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className={inputClass}
            />
            <input
              aria-label="Maximum price"
              type="number"
              min={0}
              placeholder="Max ₹"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="search-start-date" className={labelClass}>
              From Date
            </label>
            <input
              id="search-start-date"
              type="date"
              aria-label="Start date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="search-end-date" className={labelClass}>
              To Date
            </label>
            <input
              id="search-end-date"
              type="date"
              aria-label="End date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-950 bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_0px_#09090B] transition hover:bg-blue-700"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
