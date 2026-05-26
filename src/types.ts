export interface AirportResult {
  type: "airport";
  iata: string;
  name: string;
  city: string;
  country: string;
  country_code: string;
}

export interface MetroResult {
  type: "metro";
  metro_code: string;
  metro_name: string;
  country: string;
  airports: { iata: string; name: string }[];
}

export interface DisambiguationResult {
  type: "disambiguation";
  query: string;
  options: (
    | { type: "metro"; metro_code: string; country: string; hint: string }
    | { type: "airport"; iata: string; country: string; hint: string }
  )[];
}

export type SearchResult = AirportResult | MetroResult | DisambiguationResult;

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  took_ms: number;
  total: number;
}
