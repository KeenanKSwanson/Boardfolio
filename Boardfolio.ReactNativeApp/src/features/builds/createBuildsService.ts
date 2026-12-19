import { BuildsService } from "./buildsService";
import { createSQLiteBuildRepository } from "./local/sqliteBuildRepository";

export function createBuildsService(
  accountId: string | null,
): BuildsService {
  return new BuildsService(
    createSQLiteBuildRepository(accountId),
  );
}
