"use client";

import {
  createContext, useContext, useState, useEffect, useCallback, useRef,
} from "react";
import {
  createInitialState, addViolation, detectDevTools,
  requestFullscreen, isFullscreen, blockCopyPaste,
  getSecurityStatus, WARNING_LIMIT,
  type EngineState, type ViolationType, type Violation,
} from "@/lib/secure-exam-engine";
import CheatWarningModal from "@/components/CheatWarningModal";

interface AntiCheatContextType {
  state: EngineState;
  suppressed: boolean;
  active: boolean;
  examLocked: boolean;
  start: () => void;
  stop: () => void;
  getViolations: () => Violation[];
  isAutoSubmitted: () => boolean;
  recheckFullscreen: () => void;
}

const AntiCheatContext = createContext<AntiCheatContextType>({
  state: createInitialState(),
  suppressed: false,
  active: false,
  examLocked: false,
  start: () => {},
  stop: () => {},
  getViolations: () => [],
  isAutoSubmitted: () => false,
  recheckFullscreen: () => {},
});

export function useAntiCheat() {
  return useContext(AntiCheatContext);
}

interface AntiCheatProviderProps {
  children: React.ReactNode;
  onAutoSubmit?: () => void;
  attemptId?: string;
}

export default function AntiCheatProvider({
  children,
  onAutoSubmit,
  attemptId,
}: AntiCheatProviderProps) {
  const [state, setState] = useState<EngineState>(createInitialState);
  const [active, setActive] = useState(false);
  const [suppressed, setSuppressed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [lastViolationType, setLastViolationType] = useState<ViolationType | null>(null);

  const activeRef = useRef(false);
  activeRef.current = active;
  const suppressedRef = useRef(false);
  suppressedRef.current = suppressed;
  const onAutoSubmitRef = useRef(onAutoSubmit);
  onAutoSubmitRef.current = onAutoSubmit;
  const autoSubmittedRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const recordViolation = useCallback((type: ViolationType) => {
    if (!activeRef.current || suppressedRef.current) return;
    if (autoSubmittedRef.current) return;

    const currentState = stateRef.current;
    const newState = addViolation(currentState, type);

    setLastViolationType(type);
    setModalOpen(true);
    setState(newState);

    if (newState.autoSubmitted) {
      autoSubmittedRef.current = true;
      onAutoSubmitRef.current?.();
    }
  }, []);

  const recheckFullscreen = useCallback(() => {
    if (!activeRef.current || autoSubmittedRef.current) return;
    if (!isFullscreen()) {
      recordViolation("FULLSCREEN_EXIT");
    }
  }, [recordViolation]);

  useEffect(() => {
    if (!active) return;
    const handleVisibility = () => {
      if (document.hidden) recordViolation("TAB_SWITCH");
    };
    const handleBlur = () => recordViolation("TAB_SWITCH");
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [active, recordViolation]);

  useEffect(() => {
    if (!active) return;
    const handleFullscreenChange = () => {
      if (!isFullscreen() && activeRef.current && !autoSubmittedRef.current) {
        recordViolation("FULLSCREEN_EXIT");
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [active, recordViolation]);

  useEffect(() => {
    if (!active) return;
    const handleCopy = (e: ClipboardEvent) => { blockCopyPaste(e); recordViolation("COPY_PASTE_ATTEMPT"); };
    const handlePaste = (e: ClipboardEvent) => { blockCopyPaste(e); recordViolation("COPY_PASTE_ATTEMPT"); };
    const handleCut = (e: ClipboardEvent) => { blockCopyPaste(e); recordViolation("COPY_PASTE_ATTEMPT"); };
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = navigator.platform.includes("Mac") ? e.metaKey : e.ctrlKey;
      if (mod && ["c", "v", "x"].includes(e.key.toLowerCase())) {
        blockCopyPaste(e);
        recordViolation("COPY_PASTE_ATTEMPT");
      }
    };
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    document.addEventListener("cut", handleCut);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [active, recordViolation]);

  useEffect(() => {
    if (!active) return;
    const handleContext = (e: MouseEvent) => {
      e.preventDefault();
      recordViolation("RIGHT_CLICK");
    };
    document.addEventListener("contextmenu", handleContext);
    return () => document.removeEventListener("contextmenu", handleContext);
  }, [active, recordViolation]);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      if (detectDevTools()) recordViolation("DEVTOOLS_ATTEMPT");
    }, 2000);
    return () => clearInterval(interval);
  }, [active, recordViolation]);

  const start = useCallback(() => {
    autoSubmittedRef.current = false;
    setState(createInitialState());
    setActive(true);
    setSuppressed(false);
  }, []);

  const stop = useCallback(() => {
    setActive(false);
    setSuppressed(true);
  }, []);

  const getViolations = useCallback(() => state.violations, [state.violations]);
  const isAutoSubmitted = useCallback(() => autoSubmittedRef.current, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setLastViolationType(null);
    if (autoSubmittedRef.current) return;
  }, []);

  return (
    <AntiCheatContext.Provider
      value={{
        state, suppressed, active, examLocked: state.examLocked,
        start, stop, getViolations, isAutoSubmitted, recheckFullscreen,
      }}
    >
      {children}

      <CheatWarningModal
        open={modalOpen}
        violationType={lastViolationType}
        warningCount={state.warningCount}
        onAcknowledge={closeModal}
      />
    </AntiCheatContext.Provider>
  );
}
