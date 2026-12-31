import { useRef, useState } from "react";

interface GbifSuggestion {
  canonicalName: string;
  scientificName: string;
}

export function useSpeciesSuggestions() {
  const [suggestions, setSuggestions] = useState<GbifSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSuggestions = () => {
    setSuggestions([]);
    setIsOpen(false);
  };

  const fetchSuggestions = (query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 5) {
      clearSuggestions();
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.gbif.org/v1/species/suggest?q=${encodeURIComponent(query)}&limit=10`,
        );
        const data: GbifSuggestion[] = await res.json();
        const results = data.filter((s) => s.canonicalName);
        setSuggestions(results);
        setIsOpen(results.length > 0);
      } catch {
        clearSuggestions();
      }
    }, 300);
  };

  return { suggestions, isOpen, setIsOpen, fetchSuggestions, clearSuggestions };
}
