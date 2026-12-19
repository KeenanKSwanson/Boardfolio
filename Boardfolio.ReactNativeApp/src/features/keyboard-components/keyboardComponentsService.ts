import type {
    BuildComponentRepository,
    SaveBuildComponentRequest,
    StoredBuildComponent,
} from "./buildComponentRepository";

export type KeyboardComponentValidationErrorCode =
    | "nameRequired"
    | "nameTooLong"
    | "manufacturerTooLong"
    | "quantityInvalid"
    | "notesTooLong"
    | "chooseOneSwitch"
    | "switchReferenceRequiresSwitches";

export type KeyboardComponentValidationErrors =
    Partial<
        Record<
            keyof SaveBuildComponentRequest,
            KeyboardComponentValidationErrorCode
        >
    >;

export class KeyboardComponentValidationError
    extends Error {
    constructor(
        public readonly errors:
            KeyboardComponentValidationErrors,
    ) {
        super("The keyboard component has validation errors.");
        this.name = "KeyboardComponentValidationError";
    }
}

function validateComponent(
    request: SaveBuildComponentRequest,
): SaveBuildComponentRequest {
    const name = request.name.trim();
    const manufacturer =
        request.manufacturer?.trim() || null;
    const notes = request.notes?.trim() || null;
    const keyboardSwitchId =
        request.keyboardSwitchId?.trim() || null;
    const customSwitchId =
        request.customSwitchId?.trim() || null;

    const errors: KeyboardComponentValidationErrors = {};

    if (!name) {
        errors.name = "nameRequired";
    } else if (name.length > 150) {
        errors.name = "nameTooLong";
    }

    if (
        manufacturer &&
        manufacturer.length > 100
    ) {
        errors.manufacturer = "manufacturerTooLong";
    }

    if (
        !Number.isInteger(request.quantity) ||
        request.quantity < 1 ||
        request.quantity > 10000
    ) {
        errors.quantity = "quantityInvalid";
    }

    if (notes && notes.length > 2000) {
        errors.notes = "notesTooLong";
    }

    if (keyboardSwitchId && customSwitchId) {
        errors.keyboardSwitchId = "chooseOneSwitch";
        errors.customSwitchId = "chooseOneSwitch";
    }

    if (
        request.type !== "Switches" &&
        (keyboardSwitchId || customSwitchId)
    ) {
        errors.type =
            "switchReferenceRequiresSwitches";
    }

    if (Object.keys(errors).length > 0) {
        throw new KeyboardComponentValidationError(errors);
    }

    return {
        type: request.type,
        keyboardSwitchId,
        customSwitchId,
        name,
        manufacturer,
        quantity: request.quantity,
        notes,
    };
}

export class KeyboardComponentsService {
    constructor(
        private readonly repository:
            BuildComponentRepository,
    ) { }

    getAll(
        keyboardBuildId: string,
    ): Promise<StoredBuildComponent[]> {
        return this.repository.getAll(keyboardBuildId);
    }

    getById(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<StoredBuildComponent | null> {
        return this.repository.getById(
            keyboardBuildId,
            componentId,
        );
    }

    create(
        keyboardBuildId: string,
        request: SaveBuildComponentRequest,
    ): Promise<StoredBuildComponent> {
        return this.repository.create(
            keyboardBuildId,
            validateComponent(request),
        );
    }

    update(
        keyboardBuildId: string,
        componentId: string,
        request: SaveBuildComponentRequest,
    ): Promise<StoredBuildComponent> {
        return this.repository.update(
            keyboardBuildId,
            componentId,
            validateComponent(request),
        );
    }

    deleteComponent(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<StoredBuildComponent> {
        return this.repository.markDeleted(
            keyboardBuildId,
            componentId,
        );
    }
}