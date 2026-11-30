"use client";
import { useId, useRef, type ReactNode } from "react";
import { choiceIndex, type Choice } from "@/lib/design/tokens";

type SelectionProps = {
  options: readonly Choice[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
};
function Selection({
  options,
  value,
  onValueChange,
  label,
  tabs,
  id,
}: SelectionProps & { tabs: boolean; id: string }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const selected = options.some((item) => !item.disabled && item.id === value)
    ? value
    : options.find((item) => !item.disabled)?.id;
  return (
    <div
      className="ds-selection"
      role={tabs ? "tablist" : "radiogroup"}
      aria-label={label}
    >
      {options.map((item) => (
        <button
          key={item.id}
          ref={(node) => {
            refs.current[item.id] = node;
          }}
          type="button"
          id={`${id}-${item.id}-tab`}
          role={tabs ? "tab" : "radio"}
          aria-selected={tabs ? selected === item.id : undefined}
          aria-checked={tabs ? undefined : selected === item.id}
          aria-controls={tabs ? `${id}-${item.id}-panel` : undefined}
          disabled={item.disabled}
          tabIndex={selected === item.id ? 0 : -1}
          onClick={() => onValueChange(item.id)}
          onKeyDown={(event) => {
            if (
              ![
                "ArrowLeft",
                "ArrowRight",
                "ArrowUp",
                "ArrowDown",
                "Home",
                "End",
              ].includes(event.key)
            )
              return;
            event.preventDefault();
            const index = choiceIndex(options, item.id, event.key);
            if (index >= 0) {
              const next = options[index].id;
              onValueChange(next);
              refs.current[next]?.focus();
            }
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
export function SegmentedControl(props: SelectionProps) {
  const id = useId();
  return <Selection {...props} id={id} tabs={false} />;
}
export function Tabs({
  items,
  value,
  onValueChange,
  label,
}: {
  items: readonly (Choice & { content: ReactNode })[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
}) {
  const id = useId();
  const selected = items.some((item) => !item.disabled && item.id === value)
    ? value
    : items.find((item) => !item.disabled)?.id;
  return (
    <div className="ds-tabs">
      <Selection
        options={items}
        value={value}
        onValueChange={onValueChange}
        label={label}
        id={id}
        tabs
      />
      {items.map((item) => (
        <div
          key={item.id}
          id={`${id}-${item.id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-${item.id}-tab`}
          tabIndex={0}
          hidden={selected !== item.id}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
