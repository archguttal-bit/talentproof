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

export interface AntiCheatState {
  warningCount: number;
  violations: Violation[];
  autoSubmitted: boolean;
  tabSwitchCount: number;
  fullscreenExitCount: number;
  copyPasteAttempts: number;
  rightClickAttempts: number;
  devToolsWarnings: number;
}

export function createInitialState(): AntiCheatState {
  return {
    warningCount: 0,
    violations: [],
    autoSubmitted: false,
    tabSwitchCount: 0,
    fullscreenExitCount: 0,
    copyPasteAttempts: 0,
    rightClickAttempts: 0,
    devToolsWarnings: 0,
  };
}

const VIOLATION_POINTS: Record<ViolationType, number> = {
  TAB_SWITCH: 1,
  FULLSCREEN_EXIT: 1,
  COPY_PASTE_ATTEMPT: 1,
  RIGHT_CLICK: 1,
  DEVTOOLS_ATTEMPT: 2,
  MULTIPLE_DISPLAY: 0,
};

export function getViolationPoints(type: ViolationType): number {
  return VIOLATION_POINTS[type] ?? 1;
}

export function getWarningLimit(): number {
  return 3;
}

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

export function addViolation(
  state: AntiCheatState,
  type: ViolationType
): AntiCheatState {
  if (state.autoSubmitted) return state;

  const violation: Violation = { type, timestamp: Date.now() };
  const points = getViolationPoints(type);
  const newCount = Math.min(state.warningCount + points, getWarningLimit());

  const updates: Partial<AntiCheatState> = {
    warningCount: newCount,
    violations: [...state.violations, violation],
  };

  if (type === "TAB_SWITCH") updates.tabSwitchCount = state.tabSwitchCount + 1;
  if (type === "FULLSCREEN_EXIT") updates.fullscreenExitCount = state.fullscreenExitCount + 1;
  if (type === "COPY_PASTE_ATTEMPT") updates.copyPasteAttempts = state.copyPasteAttempts + 1;
  if (type === "RIGHT_CLICK") updates.rightClickAttempts = state.rightClickAttempts + 1;
  if (type === "DEVTOOLS_ATTEMPT") updates.devToolsWarnings = state.devToolsWarnings + 1;

  return { ...state, ...updates };
}

export function shouldAutoSubmit(state: AntiCheatState): boolean {
  return state.warningCount >= getWarningLimit() && !state.autoSubmitted;
}

export function detectDevTools(): boolean {
  const widthThreshold = window.outerWidth - window.innerWidth;
  const heightThreshold = window.outerHeight - window.innerHeight;
  if (widthThreshold > 160 || heightThreshold > 160) {
    return true;
  }
  return false;
}

export function detectDevToolsDebugger(): Promise<boolean> {
  return new Promise((resolve) => {
    const start = performance.now();
    debugger;
    const end = performance.now();
    resolve(end - start > 100);
  });
}

export function isFullscreen(): boolean {
  return !!document.fullscreenElement;
}

export async function requestFullscreen(): Promise<void> {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // Fullscreen may be blocked by browser
  }
}

export function exitFullscreen(): void {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

export function blockCopyPaste(e: ClipboardEvent | KeyboardEvent): void {
  e.preventDefault();
}

export function blockContextMenu(e: MouseEvent): void {
  e.preventDefault();
}

export function getSecurityStatus(state: AntiCheatState): "safe" | "warning" | "critical" {
  if (state.warningCount >= getWarningLimit()) return "critical";
  if (state.warningCount > 0) return "warning";
  return "safe";
}
