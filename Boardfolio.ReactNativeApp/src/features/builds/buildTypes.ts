import type {
  KeyboardBuildComponent,
} from "@/features/keyboard-components";

export type MediaKind =
  | "Photo"
  | "Video"
  | "SoundTest";

export type BuildMedia = {
  id: string;
  keyboardBuildId: string;
  kind: MediaKind;
  url: string;
  caption: string | null;
};

export type KeyboardBuild = {
  id: string;
  name: string;
  keyboardModel: string;
  notes: string | null;
  components: KeyboardBuildComponent[];
  media: BuildMedia[];
};

export type SaveBuildRequest = {
  name: string;
  keyboardModel: string;
  notes?: string | null;
};

export type KeyboardBuildResponse = {
  keyboardBuild: KeyboardBuild;
};

export type KeyboardBuildListResponse = {
  keyboardBuilds: KeyboardBuild[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};
