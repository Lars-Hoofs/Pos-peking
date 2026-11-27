export class ValidationError extends Error {
  override readonly name = "ValidationError";
}

export type FormFields = Readonly<Record<string, unknown>>;

const idPattern = /^[1-9]\d{0,8}$/;
const quantityPattern = /^\d{1,2}$/;
const codePattern = /^\d{4}$/;

export function formFields(body: unknown): FormFields {
  return typeof body === "object" && body !== null ? (body as FormFields) : {};
}

export function id(value: unknown, label: string): number {
  if (typeof value !== "string" || !idPattern.test(value)) {
    throw new ValidationError(`${label} is ongeldig.`);
  }
  return Number(value);
}

export function optionalId(value: unknown, label: string): number | null {
  return value === undefined || value === "" ? null : id(value, label);
}

export function idList(value: unknown, label: string): number[] {
  if (value === undefined) {
    return [];
  }
  const values: unknown[] = Array.isArray(value) ? value : [value];
  return values.map((item) => id(item, label));
}

export function optionalText(value: unknown, label: string): string {
  if (value === undefined) {
    return "";
  }
  if (typeof value !== "string") {
    throw new ValidationError(`${label} is ongeldig.`);
  }
  return value;
}

export function quantity(value: unknown): number {
  if (typeof value !== "string" || !quantityPattern.test(value.trim())) {
    throw new ValidationError("Vul een aantal in van 1 tot en met 99.");
  }
  return Number(value.trim());
}

export function accessCode(value: unknown): string {
  if (typeof value !== "string" || !codePattern.test(value)) {
    throw new ValidationError("De code bestaat uit vier cijfers.");
  }
  return value;
}
