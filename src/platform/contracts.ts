export const PLATFORM_SCHEMA_VERSION = '2.0.0' as const;

export type PillarId =
  | 'learn'
  | 'code'
  | 'sim'
  | 'design'
  | 'hardware'
  | 'control'
  | 'ai'
  | 'diagnostics'
  | 'industry'
  | 'fleet'
  | 'research'
  | 'projects'
  | 'assessment';

export type PillarCategory = 'core' | 'engineering' | 'operations';

export type ExecutionTier =
  | 'browser-sim'
  | 'native-ros2'
  | 'gpu-sim'
  | 'physical-hardware';

export type PillarStatus = 'active' | 'preview' | 'roadmap';

export interface PillarDescriptor {
  readonly schemaVersion: typeof PLATFORM_SCHEMA_VERSION;
  readonly id: PillarId;
  readonly title: string;
  readonly shortLabel: string;
  readonly category: PillarCategory;
  readonly defaultTier: ExecutionTier;
  readonly status: PillarStatus;
  readonly routeHash: string;
  readonly summary: string;
  readonly capabilities: readonly string[];
  readonly milestone: string;
}

export interface RuntimeEnvironmentStatus {
  readonly schemaVersion: typeof PLATFORM_SCHEMA_VERSION;
  readonly browserSimAvailable: boolean;
  readonly nativeRos2Connected: boolean;
  readonly rosDistro: 'humble' | 'jazzy' | 'none';
  readonly gpuSimConnected: boolean;
  readonly hardwareBridgeConnected: boolean;
}
