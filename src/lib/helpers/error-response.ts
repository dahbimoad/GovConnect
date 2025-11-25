import { ActionsResponse } from "../types/actions.type";

export function errorResponse(
    error: unknown,
    source?: string
): ActionsResponse<null> {
    const message =
        error instanceof Error && error.message
            ? error.message
            : "An error occurred";
    const statusCode = 500;
    return {
        status: "ERROR",
        statusCode,
        message,
        source,
        data: null,
    };
}
