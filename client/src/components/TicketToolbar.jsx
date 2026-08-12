import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";
import { priorityLabels, priorityOptions, statusLabels, statusOptions } from "../constants";

export default function TicketToolbar({
  query,
  onQueryChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sort,
  onSortChange,
  extraFilter,
}) {
  return (
    <div className="table-toolbar">
      <label className="search-field">
        <Search size={17} />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tickets..."
          aria-label="Search tickets"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <SlidersHorizontal size={16} className="hidden text-slate-400 sm:block" />
        {onStatusChange && (
          <select className="filter-select" value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="all">All statuses</option>
            {statusOptions.map((item) => (
              <option key={item} value={item}>{statusLabels[item]}</option>
            ))}
          </select>
        )}
        {onPriorityChange && (
          <select className="filter-select" value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
            <option value="all">All priorities</option>
            {priorityOptions.map((item) => (
              <option key={item} value={item}>{priorityLabels[item]}</option>
            ))}
          </select>
        )}
        {extraFilter}
        <label className="relative">
          <ArrowUpDown size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select className="filter-select pl-9" value={sort} onChange={(event) => onSortChange(event.target.value)}>
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
    </div>
  );
}
