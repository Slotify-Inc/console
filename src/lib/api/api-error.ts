import { Schema } from "effect";

// Domain errors arrive as { _tag, message }; request validation failures as
// RFC 9457 problem details ({ title, detail }), see the API's ProblemDetails.
const errorBodySchema = Schema.Struct({
  _tag: Schema.optional(Schema.String),
  message: Schema.optional(Schema.String),
  title: Schema.optional(Schema.String),
  detail: Schema.optional(Schema.String),
});

const decodeErrorBody = Schema.decodeUnknownOption(errorBodySchema);

const MESSAGES: Record<string, string> = {
  UnauthorizedError: "Session expirée, reconnectez-vous.",
  ForbiddenError: "Action réservée aux administrateurs.",
  EmployeeHasUpcomingAppointmentsError:
    "Ce collaborateur a des rendez-vous à venir : réassignez-les ou annulez-les d’abord.",
  BusinessHasUpcomingAppointmentsError:
    "Ce business a des rendez-vous à venir : annulez-les d’abord.",
  BusinessAlreadyExistsError: "Cette instance a déjà un business.",
  BusinessNameTakenError: "Un business actif porte déjà ce nom : renommez-le avant de restaurer.",
  EmployeeNameTakenError:
    "Un collaborateur actif porte déjà ce nom : renommez-le avant de restaurer.",
  BookingPaidError: "Ce rendez-vous est encaissé : annulez d’abord l’encaissement.",
  PaymentClosedError:
    "Cet encaissement fait partie d’une clôture de caisse : il ne peut plus être modifié.",
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: unknown;

  constructor(status: number, code: string, message: string, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.body = body;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null);
    const parsed = decodeErrorBody(body);
    const data = parsed._tag === "Some" ? parsed.value : {};
    const code = data._tag ?? data.title ?? response.statusText;
    const message = data.message ?? data.detail ?? response.statusText;
    return new ApiError(response.status, code, message, body);
  }
}

export const isApiError = (error: unknown, status?: number): error is ApiError =>
  error instanceof ApiError && (status === undefined || error.status === status);

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) return MESSAGES[error.code] ?? error.message;
  if (error instanceof TypeError) return "Impossible de joindre le serveur.";
  if (error instanceof Error) return error.message;
  return "Une erreur est survenue.";
};
