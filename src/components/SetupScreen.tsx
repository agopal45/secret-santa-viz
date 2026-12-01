import React, { useState } from 'react';
import { Sparkles, UserPlus, Trash2, Users, Play, RefreshCw } from 'lucide-react';
import { DUCK_COLORS, DUCK_SHAPE_NAMES, DuckShape, Participant } from '../types';
import { createParticipant, getDuckColor } from '../utils/graph';
import { RubberDuckIcon } from './RubberDuckIcon';

interface SetupScreenProps {
  title: string;
  onTitleChange: (title: string) => void;
  participants: Participant[];
  onParticipantsChange: (participants: Participant[]) => void;
  onStart: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  title,
  onTitleChange,
  participants,
  onParticipantsChange,
  onStart,
}) => {
  const [bulkInput, setBulkInput] = useState('');
  const [singleName, setSingleName] = useState('');

  const addNamesFromText = (raw: string) => {
    const tokens = raw
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    const existingLower = new Set(participants.map((p) => p.name.toLowerCase()));
    const added: Participant[] = [];
    let idx = participants.length;

    for (const token of tokens) {
      // Avoid accidental exact duplicate names
      let candidate = token;
      if (existingLower.has(candidate.toLowerCase())) {
        let suffix = 2;
        while (existingLower.has(`${candidate} ${suffix}`.toLowerCase())) {
          suffix++;
        }
        candidate = `${candidate} ${suffix}`;
      }
      existingLower.add(candidate.toLowerCase());
      added.push(createParticipant(candidate, idx++));
    }

    onParticipantsChange([...participants, ...added]);
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleName.trim()) return;
    addNamesFromText(singleName);
    setSingleName('');
  };

  const handleBulkImport = () => {
    if (!bulkInput.trim()) return;
    addNamesFromText(bulkInput);
    setBulkInput('');
  };

  const cycleDuckShape = (id: string) => {
    onParticipantsChange(
      participants.map((p) =>
        p.id === id ? { ...p, duckShape: (((p.duckShape + 1) % 4) as DuckShape) } : p
      )
    );
  };

  const cycleDuckColor = (id: string) => {
    onParticipantsChange(
      participants.map((p) => {
        if (p.id !== id) return p;
        const currIdx = DUCK_COLORS.findIndex((c) => c.id === p.duckColorId);
        const nextColor = DUCK_COLORS[(currIdx + 1) % DUCK_COLORS.length];
        return { ...p, duckColorId: nextColor.id };
      })
    );
  };

  const randomizeAllDucks = () => {
    onParticipantsChange(
      participants.map((p, idx) => ({
        ...p,
        duckShape: (Math.floor(Math.random() * 4) as DuckShape),
        duckColorId: DUCK_COLORS[(idx + Math.floor(Math.random() * DUCK_COLORS.length)) % DUCK_COLORS.length].id,
      }))
    );
  };

  const removeParticipant = (id: string) => {
    onParticipantsChange(participants.filter((p) => p.id !== id));
  };

  return (
    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-4 md:p-8 overflow-y-auto">
      <div className="chalk-panel w-full max-w-5xl p-5 md:p-8 flex flex-col gap-5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dashed border-white/20 pb-4">
          <div className="flex items-center gap-4">
            <div>
              <RubberDuckIcon shape={1} colorId="lemon" size={64} />
            </div>
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                className="bg-transparent text-2xl sm:text-3xl lg:text-4xl font-bold tracking-wide text-yellow-200 outline-none border-b border-transparent focus:border-yellow-300/60 w-full"
                placeholder="Secret Santa Gift Exchange"
              />
              <p className="text-sm sm:text-base text-white/75 mt-0.5">
                Add everyone&apos;s name, customize their rubber duck, then spin the chalkboard wheel!
              </p>
            </div>
          </div>
        </div>

        {/* Two-column body: Input vs Duck Roster */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Add names */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <form onSubmit={handleAddSingle} className="flex gap-2">
              <input
                type="text"
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
                placeholder="Type a name and press Enter..."
                className="chalk-input flex-1 px-3.5 py-2.5 text-lg"
              />
              <button type="submit" className="chalk-btn chalk-btn-primary px-4 py-2 text-lg font-bold">
                <UserPlus size={18} />
                Add
              </button>
            </form>

            <div className="flex flex-col gap-2">
              <label className="text-sm text-white/75 flex items-center justify-between">
                <span>Or paste a list (one per line or comma-separated):</span>
              </label>
              <textarea
                rows={4}
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder={'Alice\nBob\nCharlie, Diana, Ethan...'}
                className="chalk-input w-full p-3 text-base resize-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkImport}
                  disabled={!bulkInput.trim()}
                  className="chalk-btn px-3.5 py-1.5 text-base"
                >
                  <Sparkles size={16} />
                  Add List
                </button>
                {participants.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onParticipantsChange([])}
                    className="chalk-btn chalk-btn-coral px-3 py-1.5 text-sm ml-auto"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Duck Roster */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xl text-yellow-100">
                <Users size={20} />
                <span>Duck Flock ({participants.length})</span>
              </div>
              {participants.length > 0 && (
                <button
                  type="button"
                  onClick={randomizeAllDucks}
                  className="chalk-btn px-3 py-1 text-sm"
                  title="Shuffle all duck styles and colors"
                >
                  <RefreshCw size={14} />
                  Shuffle Ducks
                </button>
              )}
            </div>

            {participants.length === 0 ? (
              <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center border-2 border-dashed border-white/20 rounded-2xl p-6 text-center text-white/55">
                <RubberDuckIcon shape={3} colorId="lemon" size={72} />
                <p className="text-lg mt-2">No ducks on the pond yet!</p>
                <p className="text-sm">Add names one by one or paste your list on the left.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                {participants.map((p) => {
                  const color = getDuckColor(p.duckColorId);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-black/25 px-2.5 py-2 hover:border-white/40 transition"
                    >
                      <button
                        type="button"
                        onClick={() => cycleDuckShape(p.id)}
                        className="shrink-0 hover:scale-110 transition-transform cursor-pointer"
                        title={`Shape: ${DUCK_SHAPE_NAMES[p.duckShape]} (click to change)`}
                      >
                        <RubberDuckIcon shape={p.duckShape} colorId={p.duckColorId} size={46} />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="text-lg font-bold truncate text-white">{p.name}</div>
                        <div className="text-xs text-white/55 truncate">
                          {DUCK_SHAPE_NAMES[p.duckShape]}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => cycleDuckColor(p.id)}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                        title={`Color: ${color.label} (click to cycle)`}
                      >
                        <span
                          className="block w-4 h-4 rounded-full border border-white/70"
                          style={{ backgroundColor: color.fill }}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => removeParticipant(p.id)}
                        className="p-1.5 rounded-lg text-white/50 hover:text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
                        title="Remove participant"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={onStart}
                disabled={participants.length < 2}
                className="chalk-btn chalk-btn-mint px-6 py-2.5 text-xl font-bold"
              >
                <Play size={20} />
                Start Gift Exchange!
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
