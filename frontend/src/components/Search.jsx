import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { base } from "../utils/urls";
export function ProductSearch({
  enquiry = false,
  onSelect,
  onNavigate,
  initialSelection,
  onClear,
}) {
  const selectedLabel =
    initialSelection?.label ||
    (initialSelection
      ? (
          initialSelection.product_name +
          " " +
          (initialSelection.grade || "")
        ).trim()
      : "");
  const [term, setTerm] = useState(selectedLabel),
    [items, setItems] = useState([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (term.trim().length < 2 || (enquiry && initialSelection?.id)) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      setError("");
      try {
        const result = await api(
          (enquiry ? "product-search" : "search") +
            "?q=" +
            encodeURIComponent(term),
          { signal: controller.signal },
        );
        setItems(enquiry ? result.items : result);
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message);
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, enquiry, initialSelection?.id]);
  if (enquiry)
    return (
      <div className="pe-search">
        <input
          type="text"
          id="pe-product-input"
          className="form-control"
          placeholder="Search and select a product"
          aria-label="Select Product"
          maxLength={60}
          autoComplete="off"
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls="pe-list"
          aria-autocomplete="list"
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            onClear?.();
          }}
        />
        <button
          type="button"
          className="pe-clear"
          aria-label="Clear product"
          hidden={!term}
          onClick={() => {
            setTerm("");
            setItems([]);
            onClear?.();
          }}
        >
          ×
        </button>
        <ul
          className={
            "pe-list" + (items.length || busy || error ? " pe-show" : "")
          }
          id="pe-list"
          role="listbox"
        >
          {busy && <li className="pe-note">Searching…</li>}
          {error && <li className="pe-note">{error}</li>}
          {items.map((item) => (
            <li
              key={item.id}
              role="option"
              aria-selected={false}
              tabIndex={0}
              onClick={() => {
                onSelect(item);
                setTerm(item.label);
                setItems([]);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  onSelect(item);
                  setTerm(item.label);
                  setItems([]);
                }
              }}
            >
              {item.label}
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <div className="product-search">
      <label
        htmlFor={enquiry ? "enquiry-search" : "site-search"}
        className="visually-hidden"
      >
        Search products
      </label>
      <input
        autoComplete="off"
        id={enquiry ? "enquiry-search" : "site-search"}
        type="search"
        placeholder="Enter a product name"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        aria-autocomplete="list"
        aria-controls="product-results"
      />
      <div id="product-results" aria-live="polite">
        {busy && <p>Searching…</p>}
        {error && <p role="alert">{error}</p>}
        {!busy && term.length >= 2 && !items.length && !error && (
          <p>No products found.</p>
        )}
        {items.map((item, i) =>
          enquiry ? (
            <button
              type="button"
              className="search-result"
              key={item.id}
              onClick={() => {
                onSelect(item);
                setTerm("");
                setItems([]);
              }}
            >
              {item.label}
            </button>
          ) : (
            <Link
              className="search-result"
              key={i}
              to={
                item.url.startsWith(base)
                  ? "/" + item.url.slice(base.length)
                  : item.url
              }
              onClick={onNavigate}
            >
              {item.name} {item.grade}
            </Link>
          ),
        )}
      </div>
    </div>
  );
}
