import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Undo2,
  Redo2,
  Volume2,
  VolumeX,
  RotateCw,
  Users,
  Download,
  Image as ImageIcon,
  RotateCcw,
  Eye,
  EyeOff,
  PanelRightOpen,
  PanelRightClose,
  Settings2,
} from 'lucide-react';
import { AppState, GameSnapshot, GiftEdge, Participant } from './types';
import {
  computeComponents,
  getDuckColor,
  getRemainingGivers,
} from './utils/graph';
import { resolveParticipantPositions } from './utils/layout';
import { loadSavedState, saveState } from './utils/storage';
import { soundFX } from './utils/sound';
import { buildExportSvgString, downloadPngFromSvg, downloadSvg } from './utils/exportGraph';
import { HolidayWatermark } from './components/HolidayWatermark';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { SetupScreen } from './components/SetupScreen';
import { ChalkGraphCanvas } from './components/ChalkGraphCanvas';
import { ActionControlBar } from './components/ActionControlBar';
import { SpinnerWheelModal } from './components/SpinnerWheelModal';
import { EditRosterModal } from './components/EditRosterModal';
import { RubberDuckIcon } from './components/RubberDuckIcon';

function takeSnapshot(state: AppState): GameSnapshot {
  return {
    participants: state.participants.map((p) => ({ ...p, manualPos: p.manualPos ? { ...p.manualPos } : null })),
    edges: state.edges.map((e) => ({ ...e })),
    roots: [...state.roots],
    currentGiverId: state.currentGiverId,
  };
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [undoStack, setUndoStack] = useState<GameSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<GameSnapshot[]>([]);

  const [wheelOpen, setWheelOpen] = useState(false);
  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [latestEdgeId, setLatestEdgeId] = useState<string | null>(null);

  // Sync audio & localStorage
  useEffect(() => {
    soundFX.setEnabled(state.soundEnabled);
    saveState(state);
  }, [state]);

  const commitWithHistory = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const snap = takeSnapshot(prev);
      setUndoStack((u) => [...u.slice(-39), snap]);
      setRedoStack([]);
      return updater(prev);
    });
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const last = u[u.length - 1];
      setState((curr) => {
        setRedoStack((r) => [...r, takeSnapshot(curr)]);
        return { ...curr, ...last };
      });
      return u.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setState((curr) => {
        setUndoStack((u) => [...u, takeSnapshot(curr)]);
        return { ...curr, ...next };
      });
      return r.slice(0, -1);
    });
  }, []);

  // Keyboard shortcuts Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (state.phase !== 'presenting') return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.phase, handleUndo, handleRedo]);

  const remainingGivers = useMemo(
    () => getRemainingGivers(state.participants, state.edges),
    [state.participants, state.edges]
  );

  const components = useMemo(
    () =>
      computeComponents(
        state.participants,
        state.edges,
        state.roots,
        state.currentGiverId
      ),
    [state.participants, state.edges, state.roots, state.currentGiverId]
  );

  const positions = useMemo(
    () =>
      resolveParticipantPositions(
        state.participants,
        components,
        state.showWaitingOnBoard
      ),
    [state.participants, components, state.showWaitingOnBoard]
  );

  const currentGiver = useMemo(
    () => state.participants.find((p) => p.id === state.currentGiverId) ?? null,
    [state.participants, state.currentGiverId]
  );

  const allLoopsClosed = useMemo(
    () =>
      state.phase === 'presenting' &&
      state.participants.length > 0 &&
      remainingGivers.length === 0 &&
      !state.currentGiverId &&
      components.length > 0 &&
      components.every((c) => c.isClosedLoop),
    [state.phase, state.participants.length, remainingGivers.length, state.currentGiverId, components]
  );

  const fireLoopConfetti = () => {
    const pastelColors = ['#F7E98E', '#F4B6C2', '#A8D8EA', '#B5E2C3', '#D3BBE8', '#F7C59F'];
    confetti({ particleCount: 95, spread: 120, origin: { x: 0.5, y: 0.35 }, colors: pastelColors });
    confetti({ particleCount: 70, angle: 60, spread: 85, origin: { x: 0.08, y: 0.65 }, colors: pastelColors });
    confetti({ particleCount: 70, angle: 120, spread: 85, origin: { x: 0.92, y: 0.65 }, colors: pastelColors });
    setTimeout(() => {
      confetti({ particleCount: 65, spread: 140, origin: { x: 0.5, y: 0.6 }, colors: pastelColors });
    }, 180);
  };

  const handlePickRoot = (participantId: string) => {
    commitWithHistory((prev) => {
      const edgeNodes = new Set(prev.edges.flatMap((e) => [e.fromId, e.toId]));
      const activeRoots = prev.roots.filter((r) => edgeNodes.has(r));
      return {
        ...prev,
        roots: activeRoots.includes(participantId) ? activeRoots : [...activeRoots, participantId],
        currentGiverId: participantId,
      };
    });
    setWheelOpen(false);
  };

  const handleAssignGift = (receiverId: string) => {
    if (!state.currentGiverId) return;
    const fromId = state.currentGiverId;

    const newEdge: GiftEdge = {
      id: `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      fromId,
      toId: receiverId,
      order: state.edges.length + 1,
    };

    const nextEdges = [...state.edges, newEdge];
    const receiverAlreadyGave = state.edges.some((e) => e.fromId === receiverId) || receiverId === fromId;

    // Next giver is receiver if they haven't given yet; otherwise null (loop/chain ended!)
    const nextGiverId = receiverAlreadyGave ? null : receiverId;

    commitWithHistory((prev) => {
      const isNewStarter =
        !prev.roots.includes(fromId) &&
        !prev.edges.some((e) => e.fromId === fromId || e.toId === fromId);
      return {
        ...prev,
        roots: isNewStarter ? [...prev.roots, fromId] : prev.roots,
        edges: nextEdges,
        currentGiverId: nextGiverId,
      };
    });
    setLatestEdgeId(newEdge.id);

    if (receiverAlreadyGave) {
      soundFX.playLoopClosed();
      fireLoopConfetti();
    } else {
      soundFX.playChalkDraw();
    }
  };

  const handleDeleteEdge = (edgeId: string) => {
    commitWithHistory((prev) => {
      const remainingEdges = prev.edges
        .filter((e) => e.id !== edgeId)
        .map((e, idx) => ({ ...e, order: idx + 1 }));
      const removed = prev.edges.find((e) => e.id === edgeId);
      return {
        ...prev,
        edges: remainingEdges,
        currentGiverId: removed ? removed.fromId : prev.currentGiverId,
      };
    });
  };

  const handleMoveNode = (participantId: string, pos: { x: number; y: number }) => {
    setState((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === participantId ? { ...p, manualPos: pos } : p
      ),
    }));
  };

  const handleAutoArrange = () => {
    setState((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => ({ ...p, manualPos: null })),
    }));
  };

  const handleSaveRoster = (updated: Participant[]) => {
    const validIds = new Set(updated.map((p) => p.id));
    commitWithHistory((prev) => ({
      ...prev,
      participants: updated,
      edges: prev.edges.filter((e) => validIds.has(e.fromId) && validIds.has(e.toId)),
      roots: prev.roots.filter((r) => validIds.has(r)),
      currentGiverId: prev.currentGiverId && validIds.has(prev.currentGiverId) ? prev.currentGiverId : null,
    }));
  };

  const handleResetExchange = () => {
    if (state.edges.length > 0 && !window.confirm('Clear all drawn arrows and restart the gift presentation? (Your duck roster will be kept.)')) {
      return;
    }
    commitWithHistory((prev) => ({
      ...prev,
      edges: [],
      roots: [],
      currentGiverId: null,
      participants: prev.participants.map((p) => ({ ...p, manualPos: null })),
    }));
    setLatestEdgeId(null);
  };

  const handleExportSvg = () => {
    const svg = buildExportSvgString({
      title: state.title,
      participants: state.participants,
      edges: state.edges,
      components,
      positions,
    });
    downloadSvg(svg);
  };

  const handleExportPng = () => {
    const svg = buildExportSvgString({
      title: state.title,
      participants: state.participants,
      edges: state.edges,
      components,
      positions,
    });
    downloadPngFromSvg(svg);
  };

  return (
    <div className="relative w-screen h-screen flex flex-col overflow-hidden chalkboard-forest">
      {/* Chalk dust + holiday background imprint + continuous snowfall once all loops close */}
      <div className="chalk-dust-overlay absolute inset-0" />
      <HolidayWatermark />
      <SnowfallOverlay active={allLoopsClosed} />

      {state.phase === 'setup' ? (
        <SetupScreen
          title={state.title}
          onTitleChange={(title) => setState((prev) => ({ ...prev, title }))}
          participants={state.participants}
          onParticipantsChange={(participants) => {
            const validIds = new Set(participants.map((p) => p.id));
            setState((prev) => ({
              ...prev,
              participants,
              edges: prev.edges
                .filter((e) => validIds.has(e.fromId) && validIds.has(e.toId))
                .map((e, idx) => ({ ...e, order: idx + 1 })),
              roots: prev.roots.filter((r) => validIds.has(r)),
              currentGiverId:
                prev.currentGiverId && validIds.has(prev.currentGiverId)
                  ? prev.currentGiverId
                  : null,
            }));
          }}
          onStart={() => {
            setState((prev) => ({ ...prev, phase: 'presenting' }));
            setUndoStack([]);
            setRedoStack([]);
            // Automatically offer the wheel for the very first pick if no edges exist yet
            if (state.edges.length === 0 && !state.currentGiverId) {
              setWheelOpen(true);
            }
          }}
        />
      ) : (
        /* PRESENTATION MODE */
        <>
          {/* Top Navigation / Chalk Toolbar */}
          <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-dashed border-white/15 bg-black/25 backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setState((prev) => ({ ...prev, phase: 'setup' }))}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Back to Setup"
              >
                <Settings2 size={15} />
                Setup
              </button>
              <h1
                className="text-xl md:text-2xl font-bold text-yellow-200 truncate"
                style={{ fontFamily: "'Ribeye Marrow', sans-serif" }}
              >
                {state.title}
              </h1>
              <span className="hidden sm:inline-block rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-xs text-white/85 whitespace-nowrap">
                {state.edges.length}/{state.participants.length} Gifts • {components.filter((c) => c.isClosedLoop).length}{' '}
                {components.filter((c) => c.isClosedLoop).length === 1 ? 'Loop' : 'Loops'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Undo (Ctrl/Cmd+Z)"
              >
                <Undo2 size={15} />
                <span className="hidden md:inline">Undo</span>
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Redo (Ctrl/Cmd+Shift+Z)"
              >
                <Redo2 size={15} />
              </button>

              {remainingGivers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setWheelOpen(true)}
                  className="chalk-btn chalk-btn-primary px-3 py-1 text-sm font-bold"
                  title="Open Spinner Wheel"
                >
                  <RotateCw size={15} />
                  Wheel
                </button>
              )}

              <button
                type="button"
                onClick={() => setRosterModalOpen(true)}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Edit Ducks / Add Latecomer"
              >
                <Users size={15} />
                <span className="hidden lg:inline">Flock</span>
              </button>

              <button
                type="button"
                onClick={() => setState((prev) => ({ ...prev, showWaitingOnBoard: !prev.showWaitingOnBoard }))}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Toggle showing unpicked waiting ducks on the chalkboard"
              >
                {state.showWaitingOnBoard ? <Eye size={15} /> : <EyeOff size={15} />}
                <span className="hidden xl:inline">Waiting</span>
              </button>

              <button
                type="button"
                onClick={() => setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
                className="chalk-btn p-1.5"
                title={state.soundEnabled ? 'Mute sounds' : 'Unmute sounds'}
              >
                {state.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>

              <button
                type="button"
                onClick={handleExportPng}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Download PNG image"
              >
                <ImageIcon size={15} />
                <span className="hidden sm:inline">PNG</span>
              </button>

              <button
                type="button"
                onClick={handleExportSvg}
                className="chalk-btn px-2.5 py-1 text-sm"
                title="Download SVG vector"
              >
                <Download size={15} />
                <span className="hidden sm:inline">SVG</span>
              </button>

              <button
                type="button"
                onClick={handleResetExchange}
                className="chalk-btn chalk-btn-coral px-2.5 py-1 text-sm"
                title="Restart gift exchange"
              >
                <RotateCcw size={15} />
              </button>

              <button
                type="button"
                onClick={() => setSidebarOpen((s) => !s)}
                className="chalk-btn p-1.5"
                title="Toggle Flock & Loops sidebar"
              >
                {sidebarOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
              </button>
            </div>
          </header>

          {/* Main Workspace: Action Bar + Canvas + Optional Side Roster */}
          <div className="relative flex-1 flex overflow-hidden">
            <div className="relative flex-1 flex flex-col overflow-hidden">
              <ActionControlBar
                participants={state.participants}
                edges={state.edges}
                remainingGivers={remainingGivers}
                currentGiver={currentGiver}
                components={components}
                onOpenWheel={() => setWheelOpen(true)}
                onPickRootManually={handlePickRoot}
                onAssignGift={handleAssignGift}
              />

              <div className="relative flex-1 overflow-hidden">
                <ChalkGraphCanvas
                  participants={state.participants}
                  edges={state.edges}
                  components={components}
                  positions={positions}
                  currentGiverId={state.currentGiverId}
                  latestEdgeId={latestEdgeId}
                  onMoveNode={handleMoveNode}
                  onAutoArrange={handleAutoArrange}
                  onDeleteEdge={handleDeleteEdge}
                  onSetCurrentGiver={(id) =>
                    commitWithHistory((prev) => {
                      const edgeNodes = new Set(prev.edges.flatMap((e) => [e.fromId, e.toId]));
                      const activeRoots = prev.roots.filter((r) => edgeNodes.has(r));
                      return {
                        ...prev,
                        roots: activeRoots.includes(id) ? activeRoots : [...activeRoots, id],
                        currentGiverId: id,
                      };
                    })
                  }
                />
              </div>
            </div>

            {/* Collapsible Side Panel: Remaining Ducks & Discovered Loops */}
            {sidebarOpen && (
              <aside className="relative z-20 hidden md:flex w-72 lg:w-80 flex-col border-l border-dashed border-white/15 bg-black/25 backdrop-blur-sm p-3.5 gap-4 overflow-y-auto">
                {/* Remaining to Give */}
                <div>
                  <div className="flex items-center justify-between gap-2 text-sm text-yellow-200/85 mb-2">
                    <span>Still Waiting ({remainingGivers.length})</span>
                    {remainingGivers.length > 0 && !state.currentGiverId && (
                      <button
                        type="button"
                        onClick={() => setWheelOpen(true)}
                        className="text-xs underline text-yellow-200 cursor-pointer shrink-0"
                      >
                        Spin
                      </button>
                    )}
                  </div>

                  {remainingGivers.length === 0 ? (
                    <div className="text-sm text-emerald-200/80 border border-dashed border-emerald-300/30 rounded-xl p-2.5 text-center">
                      Everyone has given!
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {remainingGivers.map((p) => {
                        const isCurr = p.id === state.currentGiverId;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              if (!state.currentGiverId) handlePickRoot(p.id);
                            }}
                            title={!state.currentGiverId ? `Start next tree with ${p.name}` : p.name}
                            className={`w-full flex items-center gap-2 rounded-xl px-2 py-1 text-left transition ${
                              isCurr
                                ? 'bg-yellow-400/20 border border-yellow-300/70'
                                : 'bg-white/5 border border-white/10 hover:bg-white/10'
                            } ${!state.currentGiverId ? 'cursor-pointer' : 'cursor-default'}`}
                          >
                            <RubberDuckIcon shape={p.duckShape} colorId={p.duckColorId} size={26} />
                            <span className="text-sm font-bold truncate" style={{ color: getDuckColor(p.duckColorId).fill }}>
                              {p.name}
                            </span>
                            {isCurr && (
                              <span className="ml-auto text-[11px] text-yellow-200">
                                Active
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Connected Components / Loops */}
                <div className="flex-1">
                  <div className="text-sm text-emerald-200/85 mb-2">
                    Trees &amp; Loops ({components.length})
                  </div>
                  {components.length === 0 ? (
                    <p className="text-sm text-white/50">No trees started yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {(() => {
                        let loopCounter = 0;
                        let treeCounter = 0;
                        return components.map((comp) => {
                          const label = comp.isClosedLoop
                            ? `Loop #${++loopCounter} (${comp.nodeIds.length})`
                            : `Tree #${++treeCounter} (${comp.nodeIds.length})`;
                          const names = comp.orderedNodeIds
                            .map((id) => state.participants.find((p) => p.id === id)?.name ?? '?');
                          return (
                            <div
                              key={comp.id}
                              className={`rounded-xl border p-2.5 text-sm ${
                                comp.isClosedLoop
                                  ? 'border-emerald-300/50 bg-emerald-500/10'
                                  : 'border-white/20 bg-white/5'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold mb-1">
                                <span className={comp.isClosedLoop ? 'text-emerald-200' : 'text-yellow-100'}>
                                  {label}
                                </span>
                                <span className="text-xs">
                                  {comp.isClosedLoop ? 'Closed Loop ✓' : 'In progress…'}
                                </span>
                              </div>
                              <div className="text-xs text-white/80 leading-relaxed break-words">
                                {names.join(' → ')}
                                {comp.isClosedLoop && names.length > 0 ? ` → ${names[0]}` : ''}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </>
      )}

      {/* Wooden chalk tray at very bottom */}
      <div className="chalk-ledge relative z-30 shrink-0" />

      {/* Spinner Wheel Modal */}
      <SpinnerWheelModal
        isOpen={wheelOpen}
        candidates={remainingGivers}
        title={
          state.edges.length === 0
            ? 'Spin to Pick Who Gives First!'
            : 'Spin to Start the Next Gift Tree!'
        }
        onSelectWinner={handlePickRoot}
        onSwitchToManual={() => setWheelOpen(false)}
        onClose={() => setWheelOpen(false)}
      />

      {/* Edit Roster Modal */}
      <EditRosterModal
        isOpen={rosterModalOpen}
        participants={state.participants}
        onSave={handleSaveRoster}
        onClose={() => setRosterModalOpen(false)}
      />
    </div>
  );
}

export default App;
