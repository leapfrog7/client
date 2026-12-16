import { useEffect, useState } from "react";
import { getLeaderboard } from "./mockPublicApi";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 350;
const FINALIZATION_REFRESH_MS = 10000;

export const MOCK_LEADERBOARD_SEARCH_LIMIT = 80;

export default function useMockLeaderboard(mockTestId) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({ search: "", page: 1 });
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [request, setRequest] = useState(null);
  const [latest, setLatest] = useState(null);
  const normalizedSearch = searchTerm.trim();
  const waitingToSearch = normalizedSearch !== filters.search;

  useEffect(() => {
    if (!waitingToSearch) return;
    const timer = setTimeout(() => {
      setFilters({ search: normalizedSearch, page: 1 });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [normalizedSearch, waitingToSearch]);

  useEffect(() => {
    let current = true;
    let timer;

    async function load() {
      setRequest({ filters, pending: true });
      try {
        const response = await getLeaderboard(mockTestId, {
          page: filters.page,
          search: filters.search,
          limit: PAGE_SIZE,
        });
        if (!current) return;
        if (filters.page > response.pagination.pages) {
          setFilters({ search: filters.search, page: response.pagination.pages });
          return;
        }
        setLatest({ filters, response });
        setRequest({ filters, pending: false });
        if (response.finalizing) timer = setTimeout(load, FINALIZATION_REFRESH_MS);
      } catch (error) {
        if (current) setRequest({ filters, pending: false, error });
      }
    }

    void load();
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [mockTestId, filters, refreshVersion]);

  const loading = waitingToSearch || request?.filters !== filters || request.pending;
  const error = !loading ? request.error : null;
  const response = !waitingToSearch && !error && latest?.filters === filters ? latest.response : null;

  function clearSearch() {
    setSearchTerm("");
    if (filters.search || filters.page !== 1) setFilters({ search: "", page: 1 });
  }

  function changePage(page) {
    setFilters({ search: filters.search, page });
  }

  function refresh() {
    setRefreshVersion(version => version + 1);
  }

  return {
    searchTerm, setSearchTerm, clearSearch, changePage, refresh,
    search: filters.search, page: filters.page, loading, error, response,
    lastResponse: latest?.response,
  };
}
