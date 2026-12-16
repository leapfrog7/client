import { useCallback, useEffect, useRef, useState } from "react";
import { getPublicMockTests } from "./mockPublicApi";
import useMockWindowRefresh from "./useMockWindowRefresh";

const emptyTests = [];

export default function usePublishedMockTests() {
  const [response, setResponse] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  const pending = useRef(false);
  const tests = Array.isArray(response?.data) ? response.data : emptyTests;

  const loadTests = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setRefreshing(true);
    setError("");
    try {
      const next = await getPublicMockTests();
      if (mounted.current) setResponse(next);
    } catch (failure) {
      if (mounted.current) setError(failure.message || "The mock list could not be loaded.");
    } finally {
      pending.current = false;
      if (mounted.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void loadTests();
    return () => { mounted.current = false; };
  }, [loadTests]);

  useMockWindowRefresh(tests, response, loadTests);
  return { tests, response, refreshing, error, loadTests };
}
