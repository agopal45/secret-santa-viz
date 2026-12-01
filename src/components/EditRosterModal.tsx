import React, { useState } from 'react';
import { X, UserPlus, Trash2, Check } from 'lucide-react';
import { DUCK_COLORS, DUCK_SHAPE_NAMES, DuckShape, Participant } from '../types';
import { createParticipant, getDuckColor } from '../utils/graph';
import { RubberDuckIcon } from './RubberDuckIcon';

interface EditRosterModalProps {
  isOpen: boolean;
  participants: Participant[];
  onSave: (participants: Participant[]) => void;
  onClose: () => void;
}

export const EditRosterModal: React.FC<EditRosterModalProps> = ({
  isOpen,
  participants,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<Participant[]>(participants);
  const [newName, setNewName] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setDraft(participants);
      setNewName('');
    }
  }, [isOpen, participants]);

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setDraft((prev) => [...prev, createParticipant(newName.trim(), prev.length)]);
    setNewName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="chalk-panel w-full max-w-2xl p-5 md:p-6 flex flex-col gap-4 max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-dashed border-white/20 pb-3">
          <h2 className="text-2xl font-bold text-yellow-200">
            Edit Duck Flock
          </h2>
          <button type="button" onClick={onClose} className="chalk-btn p-1.5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add another person..."
            className="chalk-input flex-1 px-3 py-2 text-base"
          />
          <button type="submit" className="chalk-btn chalk-btn-primary px-4 py-2 text-base font-bold">
            <UserPlus size={16} />
            Add
          </button>
        </form>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {draft.map((p) => {
            const color = getDuckColor(p.duckColorId);
            return (
              <div
                key={p.id}
                className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-black/25 px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) =>
                      prev.map((item) =>
                        item.id === p.id
                          ? { ...item, duckShape: (((item.duckShape + 1) % 4) as DuckShape) }
                          : item
                      )
                    )
                  }
                  className="cursor-pointer hover:scale-110 transition-transform"
                  title={DUCK_SHAPE_NAMES[p.duckShape]}
                >
                  <RubberDuckIcon shape={p.duckShape} colorId={p.duckColorId} size={40} />
                </button>

                <input
                  type="text"
                  value={p.name}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev.map((item) => (item.id === p.id ? { ...item, name: e.target.value } : item))
                    )
                  }
                  className="chalk-input flex-1 px-2.5 py-1 text-base"
                />

                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) =>
                      prev.map((item) => {
                        if (item.id !== p.id) return item;
                        const idx = DUCK_COLORS.findIndex((c) => c.id === item.duckColorId);
                        return { ...item, duckColorId: DUCK_COLORS[(idx + 1) % DUCK_COLORS.length].id };
                      })
                    )
                  }
                  className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                  title={`Color: ${color.label}`}
                >
                  <span
                    className="block w-4 h-4 rounded-full border border-white/75"
                    style={{ backgroundColor: color.fill }}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setDraft((prev) => prev.filter((item) => item.id !== p.id))}
                  disabled={draft.length <= 2}
                  className="p-1.5 text-white/50 hover:text-rose-300 disabled:opacity-30 cursor-pointer"
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-white/20">
          <button type="button" onClick={onClose} className="chalk-btn px-4 py-2 text-base">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft.filter((p) => p.name.trim().length > 0));
              onClose();
            }}
            className="chalk-btn chalk-btn-mint px-5 py-2 text-base font-bold"
          >
            <Check size={17} />
            Save Flock
          </button>
        </div>
      </div>
    </div>
  );
};
