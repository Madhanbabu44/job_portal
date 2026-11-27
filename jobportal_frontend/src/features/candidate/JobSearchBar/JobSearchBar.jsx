import LocationPicker from "../LocationPicker/LocationPicker";
import "./JobSearchBar.css";

export default function JobSearchBar({
  query,
  onQuery,
  locations,
  onLocations,
  locationOptions,
}) {
  return (
    <div className="c-searchwrap">
      <div className="c-searchbar" role="search">
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Job title, company or skill"
          aria-label="Job title, company or skill"
        />
        {query && (
          <button
            type="button"
            className="c-search-clear"
            aria-label="Clear search"
            onClick={() => onQuery("")}
          >
            ×
          </button>
        )}
        <LocationPicker
          options={locationOptions}
          selected={locations}
          onChange={onLocations}
        />
      </div>
      {locations.length > 0 && (
        <div className="c-sel-locs" aria-label="Selected locations">
          {locations.map((l) => (
            <span key={l} className="c-tag">
              {l}
              <button
                type="button"
                aria-label={`Remove ${l}`}
                onClick={() => onLocations(locations.filter((x) => x !== l))}
              >
                x
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
