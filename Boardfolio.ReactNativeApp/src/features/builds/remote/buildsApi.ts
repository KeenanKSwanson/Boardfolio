import { apiRequest } from "@/api/client";

import type {
  KeyboardBuildListResponse,
  KeyboardBuildResponse,
  SaveBuildRequest,
} from "../buildTypes";

type GetBuildsOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
};

export function getBuilds({
  accessToken,
  page = 1,
  pageSize = 20,
}: GetBuildsOptions) {
  const query = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  return apiRequest<KeyboardBuildListResponse>(
    `/api/builds?${query}`,
    { accessToken },
  );
}

export function getBuild(
  id: string,
  accessToken: string,
) {
  return apiRequest<KeyboardBuildResponse>(
    `/api/builds/${encodeURIComponent(id)}`,
    { accessToken },
  );
}

export function createBuild(
  request: SaveBuildRequest,
  accessToken: string,
) {
  return apiRequest<KeyboardBuildResponse>("/api/builds", {
    method: "POST",
    accessToken,
    body: JSON.stringify(request),
  });
}

export function updateBuild(
  id: string,
  request: SaveBuildRequest,
  accessToken: string,
) {
  return apiRequest<KeyboardBuildResponse>(
    `/api/builds/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      accessToken,
      body: JSON.stringify(request),
    },
  );
}

export function deleteBuild(
  id: string,
  accessToken: string,
) {
  return apiRequest<void>(
    `/api/builds/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      accessToken,
    },
  );
}