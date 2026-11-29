import { Search, X } from 'lucide-react';

interface MenuSearchProps {
  query: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function MenuSearch({
  query,
  onChange,
  placeholder = 'Search chai, momo, pizza, burger...',
}: MenuSearchProps) {
  return (
    <div className="relative flex-1">
      <label htmlFor="menu-search-input" className="sr-only">
        Search menu items
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#D5C3A8]"
        aria-hidden="true"
      />
      <input
        id="menu-search-input"
        type="search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="min-h-[44px] w-full rounded-sm border border-[#3D352B] bg-[#25211D] pr-10 pl-9 text-sm text-[#F5E7CE] placeholder-[#D5C3A8]/65 transition-colors focus:border-[#FFCC00] focus:outline-none"
      />
      {query.length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm text-[#D5C3A8] hover:text-[#FFCC00] focus-visible:outline-2 focus-visible:outline-[#FFCC00]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
