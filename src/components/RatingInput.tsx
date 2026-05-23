import { useState, useEffect } from 'react';

type Props = {
  value: number;
  onChange: (v: number) => void;
};

export function RatingInput({ value, onChange }: Props) {
  const [input, setInput] = useState(String(value));

  useEffect(() => { setInput(String(value)); }, [value]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value);
    const n = parseInt(e.target.value);
    if (!isNaN(n)) onChange(Math.min(100, Math.max(0, n)));
  }

  function handleBlur() {
    const n = parseInt(input);
    if (isNaN(n)) {
      setInput(String(value));
    } else {
      const clamped = Math.min(100, Math.max(0, n));
      setInput(String(clamped));
      onChange(clamped);
    }
  }

  const pct = value / 100;
  const color = pct >= 0.8 ? 'bg-green-500' : pct >= 0.6 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          max={100}
          value={input}
          onChange={handleChange}
          onBlur={handleBlur}
          className="w-14 text-center text-sm font-bold bg-slate-700 border border-slate-600 rounded px-1 py-0.5 text-white focus:outline-none focus:border-blue-400"
        />
        <div className="flex-1 h-1.5 bg-slate-600 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${color}`}
            style={{ width: `${value}%` }}
          />
        </div>
      </div>
    </div>
  );
}
