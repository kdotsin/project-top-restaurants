import React, { useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import type { SearchResult, Task } from "../types/types.ts";

export default function RestaurantSearch({
  projectId,
  savedPlaceIds,
  onSaved,
}: {
  projectId: string;
  savedPlaceIds: string[];
  onSaved: (task: Task) => void;
}) {
  const [search, setSearch] = useState<string>("");
  // null means nothing has been searched yet, an empty array means no matches
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  // the placeId being saved right now, so only that button says "Saving..."
  const [savingId, setSavingId] = useState<string>("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (search.trim() === "") {
      setError("Type a restaurant name to search");
      return;
    }

    setError("");
    setLoading(true);
    try {
      // params lets axios encode the text safely, so names like "Joe's & Co" work
      const response = await api.get<SearchResult[]>("/search", { params: { q: search } });
      setResults(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(result: SearchResult) {
    setError("");
    setSavingId(result.placeId);
    try {
      const response = await api.post<Task>(`/projects/${projectId}/tasks`, result);
      onSaved(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="panel flex flex-col gap-4 p-4">
      <h2 className="neon-title text-lg">Find a Restaurant</h2>

      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <input
          className="input flex-1"
          placeholder="Search by name, like Joe's Pizza or Katz's"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Restaurant name"
        />
        <button type="submit" className="btn-neon" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p className="error-text" role="alert">{error}</p>}

      {results && results.length === 0 && (
        <p className="muted">No restaurants found. Try a different name.</p>
      )}

      {results && results.length > 0 && (
        <ul className="flex flex-col gap-2">
          {results.map((result) => {
            const alreadySaved = savedPlaceIds.includes(result.placeId);
            return (
              <li
                key={result.placeId}
                className="flex flex-col gap-2 rounded border border-neon/20 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-cyan-50">{result.name}</p>
                  {/* chains share a name, the address tells them apart */}
                  <p className="muted text-sm break-words">{result.address}</p>
                </div>
                {alreadySaved && (
                  <span className="shrink-0 font-display text-xs tracking-widest text-neon uppercase">Saved</span>
                )}
                {!alreadySaved && (
                  <button
                    type="button"
                    className="btn-neon shrink-0 px-3 py-1 text-xs"
                    onClick={() => handleSave(result)}
                    disabled={savingId !== ""}
                  >
                    {savingId === result.placeId ? "Saving..." : "Save"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* the map data is from OpenStreetMap and the search is from Geoapify, both ask for credit */}
      <p className="text-xs text-cyan-100/50">
        Powered by{" "}
        <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer" className="hover:text-neon">Geoapify</a>
        {" · "}
        &copy;{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="hover:text-neon">
          OpenStreetMap
        </a>{" "}
        contributors
      </p>
    </div>
  );
}
