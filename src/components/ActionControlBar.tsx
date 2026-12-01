import React, { useMemo, useRef, useState } from 'react';
import { RotateCw, ArrowRight, Search, Crown } from 'lucide-react';
import { ConnectedComponent, GiftEdge, Participant } from '../types';
import { getDuckColor, getReceiverIds } from '../utils/graph';
import { RubberDuckIcon } from './RubberDuckIcon';

interface ActionControlBarProps {
  participants: Participant[];
  edges: GiftEdge[];
  remainingGivers: Participant[];
  currentGiver: Participant | null;
  components: ConnectedComponent[];
  onOpenWheel: () => void;
  onPickRootManually: (participantId: string) => void;
  onAssignGift: (receiverId: string) => void;
}

export const ActionControlBar: React.FC<ActionControlBarProps> = ({
  participants,
  edges,
  remainingGivers,
  currentGiver,
  components,
  onOpenWheel,
  onPickRootManually,
  onAssignGift,
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const receiverIds = useMemo(() => getReceiverIds(edges), [edges]);
  const giverIds = useMemo(() => new Set(edges.map((e) => e.fromId)), [edges]);

  // Identify current component root so we can highlight "Closes Loop!"
  const currentCompRootId = useMemo(() => {
    if (!currentGiver) return null;
    const comp = components.find((c) => c.nodeIds.includes(currentGiver.id));
    return comp?.rootId ?? null;
  }, [components, currentGiver]);

  const allDone = participants.length > 0 && remainingGivers.length === 0 && !currentGiver;

  // Candidates when currentGiver is active (who did they get a gift for?)
  const receiverCandidates = useMemo(() => {
    if (!currentGiver) return [];
    const q = query.trim().toLowerCase();
    return participants
      .filter((p) => p.id !== currentGiver.id)
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => {
        // Prioritize: 1) closes current loop (is root & hasn't received), 2) hasn't received yet, 3) already received
        const aCloses = a.id === currentCompRootId && !receiverIds.has(a.id) ? 0 : 1;
        const bCloses = b.id === currentCompRootId && !receiverIds.has(b.id) ? 0 : 1;
        if (aCloses !== bCloses) return aCloses - bCloses;

        const aRec = receiverIds.has(a.id) ? 1 : 0;
        const bRec = receiverIds.has(b.id) ? 1 : 0;
        if (aRec !== bRec) return aRec - bRec;
        return a.name.localeCompare(b.name);
      });
  }, [currentGiver, participants, query, currentCompRootId, receiverIds]);

  // Candidates when picking the next tree root manually
  const manualRootCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return remainingGivers.filter((p) => !q || p.name.toLowerCase().includes(q));
  }, [remainingGivers, query]);

  const handleSubmitInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentGiver) {
      if (receiverCandidates.length > 0) {
        onAssignGift(receiverCandidates[0].id);
        setQuery('');
        setShowDropdown(false);
      }
    } else if (manualRootCandidates.length > 0) {
      onPickRootManually(manualRootCandidates[0].id);
      setQuery('');
      setShowDropdown(false);
    }
  };

  return (
    <div className="relative z-30 w-full max-w-4xl mx-auto px-3 pt-2">
      <div className="chalk-panel px-4 py-3 flex flex-col gap-2.5">
        {allDone ? (
          /* ALL GIFTS ASSIGNED (QUIET STATUS) */
          <div className="flex items-center justify-between gap-3 py-0.5 text-sm md:text-base text-white/80">
            <span>
              All {participants.length} gifts assigned • {components.filter((c) => c.isClosedLoop).length}{' '}
              {components.filter((c) => c.isClosedLoop).length === 1 ? 'loop' : 'loops'}
            </span>
          </div>
        ) : currentGiver ? (
          /* ACTIVE GIVER: SELECT / TYPE RECEIVER */
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex items-center gap-2.5 shrink-0">
              <RubberDuckIcon shape={currentGiver.duckShape} colorId={currentGiver.duckColorId} size={44} />
              <div>
                <div className="text-xs text-yellow-200/80">Current Gift Giver</div>
                <div className="text-xl font-bold leading-tight" style={{ color: getDuckColor(currentGiver.duckColorId).fill }}>
                  {currentGiver.name}
                </div>
              </div>
              <ArrowRight size={20} className="text-white/50 hidden md:block mx-1" />
            </div>

            <form onSubmit={handleSubmitInput} className="relative flex-1">
              <div className="relative flex items-center">
                <Search size={17} className="absolute left-3 text-white/45 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder={`Type or pick who ${currentGiver.name} got a gift for...`}
                  className="chalk-input w-full pl-9 pr-24 py-2 text-lg"
                />
                {receiverCandidates.length > 0 && (
                  <button
                    type="submit"
                    className="chalk-btn chalk-btn-mint absolute right-1.5 px-3 py-1 text-sm font-bold"
                  >
                    Add →
                  </button>
                )}
              </div>

              {/* Searchable Dropdown */}
              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="chalk-panel absolute left-0 right-0 top-full mt-1.5 z-20 max-h-60 overflow-y-auto p-1.5 space-y-1">
                    {receiverCandidates.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-white/55">No matching names</div>
                    ) : (
                      receiverCandidates.map((cand) => {
                        const alreadyReceived = receiverIds.has(cand.id);
                        const alreadyGave = giverIds.has(cand.id);
                        const closesLoop = cand.id === currentCompRootId && alreadyGave;
                        const closesOther = !closesLoop && alreadyGave;

                        return (
                          <button
                            key={cand.id}
                            type="button"
                            onClick={() => {
                              onAssignGift(cand.id);
                              setQuery('');
                              setShowDropdown(false);
                            }}
                            className="w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left hover:bg-white/10 transition cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <RubberDuckIcon shape={cand.duckShape} colorId={cand.duckColorId} size={30} />
                              <span className="text-lg font-bold truncate">{cand.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 text-xs">
                              {closesLoop && (
                                <span className="rounded-full bg-emerald-400/25 border border-emerald-300/70 px-2 py-0.5 text-emerald-200 font-bold flex items-center gap-1">
                                  <Crown size={11} /> Closes Loop!
                                </span>
                              )}
                              {closesOther && (
                                <span className="rounded-full bg-sky-400/20 border border-sky-300/50 px-2 py-0.5 text-sky-200">
                                  Already gave
                                </span>
                              )}
                              {alreadyReceived && (
                                <span className="rounded-full bg-rose-400/20 border border-rose-300/60 px-2 py-0.5 text-rose-200">
                                  Already received
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </form>
          </div>
        ) : (
          /* NO CURRENT GIVER: SPIN WHEEL OR PICK MANUALLY FOR NEXT TREE */
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenWheel}
                className="chalk-btn chalk-btn-primary px-4 py-2 text-lg font-bold shrink-0 whitespace-nowrap"
              >
                <RotateCw size={18} />
                Spin the Wheel ({remainingGivers.length} left)
              </button>
              <span className="text-white/55 text-sm hidden lg:inline whitespace-nowrap">or pick root manually:</span>
            </div>

            <form onSubmit={handleSubmitInput} className="relative flex-1 min-w-[230px]">
              <div className="relative flex items-center">
                <Search size={16} className="absolute left-3 text-white/45 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder="Type/pick starter..."
                  className="chalk-input w-full pl-9 pr-20 py-1.5 text-base"
                />
                {manualRootCandidates.length > 0 && (
                  <button
                    type="submit"
                    className="chalk-btn chalk-btn-mint absolute right-1.5 px-2.5 py-0.5 text-sm font-bold"
                  >
                    Pick
                  </button>
                )}
              </div>

              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                  <div className="chalk-panel absolute left-0 right-0 top-full mt-1.5 z-20 max-h-56 overflow-y-auto p-1.5 space-y-1">
                    {manualRootCandidates.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-white/55">No remaining people match</div>
                    ) : (
                      manualRootCandidates.map((cand) => (
                        <button
                          key={cand.id}
                          type="button"
                          onClick={() => {
                            onPickRootManually(cand.id);
                            setQuery('');
                            setShowDropdown(false);
                          }}
                          className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left hover:bg-white/10 transition cursor-pointer"
                        >
                          <RubberDuckIcon shape={cand.duckShape} colorId={cand.duckColorId} size={28} />
                          <span className="text-base font-bold">{cand.name}</span>
                          <span className="ml-auto text-xs text-amber-200/80">Start new tree</span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
