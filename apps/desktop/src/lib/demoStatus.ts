import type { DemoStatus } from "@/types/demo";

export function demoStatusChipLabel(status: DemoStatus): string {
  switch (status) {
    case "idle":
      return "standby";
    case "running":
    case "ok":
    case "error":
      return status;
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function demoStatusToneClass(status: DemoStatus): string {
  switch (status) {
    case "error":
      return "text-[var(--olvido-danger)]";
    case "ok":
      return "text-[var(--olvido-success)]";
    case "running":
      return "text-[var(--olvido-cyan)]";
    case "idle":
      return "text-[var(--olvido-muted)]";
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}
