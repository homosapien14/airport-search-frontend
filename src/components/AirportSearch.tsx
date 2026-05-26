import { useState, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { useAirportSearch } from '../hooks/useAirportSearch';
import { SearchResults } from './SearchResults';

export function AirportSearch() {
  const { query, setQuery, results, isLoading, error } = useAirportSearch();
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsFocused(false);
    }
  };

  const handleSelect = (result: any) => {
    console.log("Selected:", result);
    // In a real app, this would route to a search results page or update global state.
    // We'll just reset the query to demonstrate selection.
    if (result.iata) {
      setQuery(result.iata);
    } else if (result.metro_code) {
      setQuery(result.metro_code);
    }
    setIsFocused(false);
  };

  return (
    <div 
      className={`search-wrapper ${isFocused ? 'focused' : ''}`}
      ref={containerRef}
    >
      <div className="input-container">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21L16.65 16.65" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        
        <input
          type="text"
          className="search-input"
          placeholder="Search city, region, or airport..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(-1);
            setIsFocused(true);
          }}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          // Intentionally omitting onBlur here so clicks inside the results don't close it instantly.
          // In a real app, we'd use a click-outside hook to close it.
        />

        {isLoading && (
          <div className="loader"></div>
        )}
      </div>

      {isFocused && query.length >= 2 && (
        <div className="results-dropdown">
          {error ? (
            <div className="error-message">{error}</div>
          ) : results.length > 0 ? (
            <SearchResults 
              results={results} 
              selectedIndex={selectedIndex} 
              onSelect={handleSelect} 
            />
          ) : !isLoading ? (
            <div className="no-results">No airports found for "{query}".</div>
          ) : null}
        </div>
      )}
    </div>
  );
}
