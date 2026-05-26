import type { SearchResult } from '../types';

interface SearchResultsProps {
  results: SearchResult[];
  selectedIndex: number;
  onSelect: (result: any) => void;
}

export function SearchResults({ results, selectedIndex, onSelect }: SearchResultsProps) {
  if (results.length === 0) return null;

  return (
    <ul className="results-container">
      {results.map((result, idx) => {
        const isSelected = idx === selectedIndex;
        const className = `result-item ${isSelected ? 'selected' : ''}`;

        if (result.type === 'airport') {
          return (
            <li key={result.iata} className={className} onClick={() => onSelect(result)}>
              <div className="result-main">
                <span className="result-code">{result.iata}</span>
                <span className="result-name">{result.name}</span>
              </div>
              <div className="result-sub">
                {result.city}, {result.country}
              </div>
            </li>
          );
        }

        if (result.type === 'metro') {
          return (
            <li key={result.metro_code} className={className} onClick={() => onSelect(result)}>
              <div className="result-main">
                <span className="result-code metro-tag">METRO</span>
                <span className="result-name">{result.metro_name} ({result.metro_code})</span>
              </div>
              <div className="result-sub">
                {result.country} • Includes: {result.airports.map(a => a.iata).join(', ')}
              </div>
            </li>
          );
        }

        if (result.type === 'disambiguation') {
          return (
            <li key="disambig" className="result-item disambiguation-container">
              <div className="disambiguation-header">
                Did you mean {result.query} in...
              </div>
              <ul className="disambiguation-options">
                {result.options.map((opt, oIdx) => (
                  <li key={oIdx} className="disambiguation-option" onClick={(e) => {
                    e.stopPropagation();
                    onSelect(opt);
                  }}>
                    <span className="disambig-country">{opt.country}</span>
                    <span className="disambig-hint">{opt.hint}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        }

        return null;
      })}
    </ul>
  );
}
