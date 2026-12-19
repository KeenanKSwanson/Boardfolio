import {
    createSQLiteBuildComponentRepository,
} from "./local/sqliteBuildComponentRepository";
import {
    KeyboardComponentsService,
} from "./keyboardComponentsService";

export function createKeyboardComponentsService(
    accountId: string | null,
): KeyboardComponentsService {
    return new KeyboardComponentsService(
        createSQLiteBuildComponentRepository(accountId),
    );
}