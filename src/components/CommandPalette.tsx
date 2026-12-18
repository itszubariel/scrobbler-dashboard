import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./Icons";
import { SECTIONS } from "../lib/sections";

interface Item {
  id: string;
  label: string;
  hint?: string;
  icon: string;
  run: () => void;
}

interface Props {
  onClose: () => void;
  onGo: (id: string) => void;
  onOpen: (type: "artist" | "genre", name: string) => void;
}

export default function CommandPalette({ onClose, onGo, onOpen }: Props) {
  const [q, setQ] = useState("");
  const [on, setOn] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
  }, []);

  const items = useMemo<Item[]>(() => {
    const needle = q.trim().toLowerCase();
    const list: Item[] = SECTIONS.filter((s) => !needle || s.label.includes(needle)).map((s) => ({
      id: `go-${s.id}`,
      label: s.label,
      hint: s.key,
      icon: s.id,
      run: () => onGo(s.id),
    }));
    if (needle) {
      list.push({
        id: "artist",
        label: `look up artist “${q.trim()}”`,
        icon: "search",
        run: () => onOpen("artist", q.trim()),
      });
      list.push({
        id: "genre",
        label: `look up genre “${q.trim()}”`,
        icon: "search",
        run: () => onOpen("genre", q.trim()),
      });
    }
    return list;
  }, [q, onGo, onOpen]);

  const run = (i: number) => {
    const item = items[i];
    if (!item) return;
    onClose();
    item.run();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOn((n) => (n + 1) % Math.max(1, items.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOn((n) => (n - 1 + items.length) % Math.max(1, items.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(on);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="cmdk-backdrop" onMouseDown={onClose}>
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Jump to"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <input
          ref={input}
          className="cmdk-input"
          placeholder="jump to a page, or look up an artist or genre"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOn(0);
          }}
          onKeyDown={onKey}
        />
        <div className="cmdk-list">
          {items.length === 0 ? (
            <p className="cmdk-empty">nothing matches</p>
          ) : (
            items.map((item, i) => (
              <button
                key={item.id}
                className={i === on ? "cmdk-item on" : "cmdk-item"}
                onMouseEnter={() => setOn(i)}
                onClick={() => run(i)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.hint ? <kbd className="cmdk-key">{item.hint}</kbd> : null}
              </button>
            ))
          )}
        </div>
        <div className="cmdk-foot">
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
