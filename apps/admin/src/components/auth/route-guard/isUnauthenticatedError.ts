import { ApiError } from "@ject/api-client";

export function isUnauthenticatedError(error: unknown) {
  return error instanceof ApiError && error.httpStatus < 500;
}
