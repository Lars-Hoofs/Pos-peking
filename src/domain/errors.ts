export class RuleError extends Error {
  override readonly name = "RuleError";
}

export class NotFoundError extends Error {
  override readonly name = "NotFoundError";
}
