export type ViolationType =
  | "TAB_SWITCH"
  | "FULLSCREEN_EXIT"
  | "COPY_PASTE_ATTEMPT"
  | "RIGHT_CLICK"
  | "DEVTOOLS_ATTEMPT"
  | "MULTIPLE_DISPLAY";

export interface Violation {
  type: ViolationType;
  timestamp: number;
}

export interface EngineState {
  warningCount: number;
  violations: Violation[];
  autoSubmitted: boolean;
  examLocked: boolean;
}

export const WARNING_LIMIT = 3;

export const WARNING_MESSAGES: Record<ViolationType, string> = {
  TAB_SWITCH: "Leaving the assessment tab is not allowed.",
  FULLSCREEN_EXIT: "Fullscreen mode is mandatory during assessment.",
  COPY_PASTE_ATTEMPT: "Copy and paste is disabled during assessment.",
  RIGHT_CLICK: "Right click is disabled during assessment.",
  DEVTOOLS_ATTEMPT: "Developer tools are not allowed during assessment.",
  MULTIPLE_DISPLAY: "Multiple display usage detected.",
};

export const VIOLATION_LABELS: Record<ViolationType, string> = {
  TAB_SWITCH: "Tab Switch",
  FULLSCREEN_EXIT: "Fullscreen Exit",
  COPY_PASTE_ATTEMPT: "Copy & Paste",
  RIGHT_CLICK: "Right Click",
  DEVTOOLS_ATTEMPT: "DevTools Detection",
  MULTIPLE_DISPLAY: "Multiple Displays",
};

export function createInitialState(): EngineState {
  return {
    warningCount: 0,
    violations: [],
    autoSubmitted: false,
    examLocked: false,
  };
}

export function detectDevTools(): boolean {
  const w = window.outerWidth - window.innerWidth;
  const h = window.outerHeight - window.innerHeight;
  return w > 160 || h > 160;
}

export function isFullscreen(): boolean {
  return !!document.fullscreenElement;
}

export async function requestFullscreen(): Promise<boolean> {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
    return true;
  } catch {
    return false;
  }
}

export function exitFullscreen(): void {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

export function blockCopyPaste(e: Event): void {
  e.preventDefault();
}

export function addViolation(state: EngineState, type: ViolationType): EngineState {
  if (state.autoSubmitted) return state;

  const warningCount = Math.min(state.warningCount + 1, WARNING_LIMIT);
  const autoSubmitted = warningCount >= WARNING_LIMIT;
  const examLocked = warningCount >= WARNING_LIMIT;

  return {
    warningCount,
    violations: [...state.violations, { type, timestamp: Date.now() }],
    autoSubmitted,
    examLocked,
  };
}

export function getWarningLimit(): number {
  return WARNING_LIMIT;
}

export function getSecurityStatus(state: EngineState): "safe" | "warning" | "critical" {
  if (state.warningCount >= WARNING_LIMIT) return "critical";
  if (state.warningCount > 0) return "warning";
  return "safe";
}
