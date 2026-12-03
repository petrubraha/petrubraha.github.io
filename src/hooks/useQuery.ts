import { useCallback, useState } from 'react';

import { parseQuery, serializeQuery, type ViewQuery } from '../state/query.ts';

export interface QueryState {
  readonly query: ViewQuery;
  readonly setQuery: (query: ViewQuery) => void;
}

/** Keeps the view filters in the URL, replacing the history entry so filter clicks add no Back steps. */
export function useQuery(years: readonly number[]): QueryState {
  const [query, setQueryState] = useState(() => parseQuery(window.location.search, years));

  const setQuery = useCallback((nextQuery: ViewQuery) => {
    const search = serializeQuery(nextQuery);
    const url = search === '' ? window.location.pathname : `${window.location.pathname}?${search}`;
    window.history.replaceState(window.history.state, '', url);
    setQueryState(nextQuery);
  }, []);

  return { query, setQuery };
}
