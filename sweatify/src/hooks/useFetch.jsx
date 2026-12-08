import { useEffect, useState } from "react";

export default function useFetch(fetcher, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({
    data: null,
    loading: enabled,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }

  
    let ignore = false;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    fetcher()
      .then((data) => {
        if (!ignore) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (!ignore)
          setState({ data: null, loading: false, error: err.message });
      });

    return () => {
      ignore = true;
    };
    
  }, [...deps, enabled, reloadKey]);

  return { ...state, reload: () => setReloadKey((key) => key + 1) };
}
