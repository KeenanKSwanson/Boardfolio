import type {
  BuildRepository,
  StoredKeyboardBuild,
} from "./buildRepository";
import type { SaveBuildRequest } from "./buildTypes";

export type BuildValidationErrorCode =
  | "nameRequired"
  | "nameTooLong"
  | "modelRequired"
  | "modelTooLong"
  | "notesTooLong";

export type BuildValidationErrors = Partial<
  Record<keyof SaveBuildRequest, BuildValidationErrorCode>
>;

export class BuildValidationError extends Error {
  constructor(
    public readonly errors: BuildValidationErrors,
  ) {
    super("The build has validation errors.");
    this.name = "BuildValidationError";
  }
}

function validateBuild(
  request: SaveBuildRequest,
): SaveBuildRequest {
  const name = request.name.trim();
  const keyboardModel = request.keyboardModel.trim();
  const notes = request.notes?.trim() || null;

  const errors: BuildValidationErrors = {};

  if (!name) {
    errors.name = "nameRequired";
  } else if (name.length > 100) {
    errors.name = "nameTooLong";
  }

  if (!keyboardModel) {
    errors.keyboardModel = "modelRequired";
  } else if (keyboardModel.length > 150) {
    errors.keyboardModel = "modelTooLong";
  }

  if (notes && notes.length > 2000) {
    errors.notes = "notesTooLong";
  }

  if (Object.keys(errors).length > 0) {
    throw new BuildValidationError(errors);
  }

  return {
    name,
    keyboardModel,
    notes,
  };
}

export class BuildsService {
  constructor(
    private readonly repository: BuildRepository,
  ) {}

  getAll(): Promise<StoredKeyboardBuild[]> {
    return this.repository.getAll();
  }

  getById(
    id: string,
  ): Promise<StoredKeyboardBuild | null> {
    return this.repository.getById(id);
  }

  create(
    request: SaveBuildRequest,
  ): Promise<StoredKeyboardBuild> {
    return this.repository.create(
      validateBuild(request),
    );
  }

  update(
    id: string,
    request: SaveBuildRequest,
  ): Promise<StoredKeyboardBuild> {
    return this.repository.update(
      id,
      validateBuild(request),
    );
  }

  deleteBuild(
    id: string,
  ): Promise<StoredKeyboardBuild> {
    return this.repository.markDeleted(id);
  }
}
