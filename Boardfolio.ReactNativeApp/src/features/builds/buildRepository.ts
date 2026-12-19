import type {
  KeyboardBuild,
  SaveBuildRequest,
} from "./buildTypes";

export type BuildSyncStatus =
  | "local-only"
  | "pending"
  | "synced"
  | "failed";

export type StoredKeyboardBuild = KeyboardBuild & {
  accountId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  syncStatus: BuildSyncStatus;
};

export interface BuildRepository {
  getAll(): Promise<StoredKeyboardBuild[]>;

  getById(
    id: string,
  ): Promise<StoredKeyboardBuild | null>;

  create(
    request: SaveBuildRequest,
  ): Promise<StoredKeyboardBuild>;

  update(
    id: string,
    request: SaveBuildRequest,
  ): Promise<StoredKeyboardBuild>;

  markDeleted(
    id: string,
  ): Promise<StoredKeyboardBuild>;

  purge(
    id: string,
  ): Promise<void>;
}