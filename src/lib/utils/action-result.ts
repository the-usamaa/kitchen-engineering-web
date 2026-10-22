/** Server Action return shape (docs/05). Expected failures are returned, never thrown. */
export type ActionSuccess<T = undefined> = { ok: true; data: T };
export type ActionFailure = {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string[] | undefined>;
};
export type ActionResult<T = undefined> = ActionSuccess<T> | ActionFailure;

export const success = <T = undefined>(data?: T): ActionSuccess<T> => ({
  ok: true,
  data: data as T,
});

export const failure = (
  error: string,
  fieldErrors?: ActionFailure["fieldErrors"],
): ActionFailure => ({ ok: false, error, fieldErrors });
