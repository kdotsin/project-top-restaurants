import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api.ts";

// loads data from our API with GET. Pass null as the url to skip loading.
export default function useFetch<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(url !== null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!url) {
      return;
    }

    let ignore = false;

    async function fetchData(path: string) {
      setLoading(true);
      setError("");
      try {
        const response = await api.get<T>(path);
        if (!ignore) {
          setData(response.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchData(url);

    // if the url changes before the request finishes, ignore the old answer
    return () => {
      ignore = true;
    };
  }, [url]);

  // with no url there is nothing to show, even if something was loaded before (for example before logging out)
  if (!url) {
    return { data: null, loading: false, error: "", setData };
  }

  // setData lets a page update what it shows after it changes something
  return { data, loading, error, setData };
}
