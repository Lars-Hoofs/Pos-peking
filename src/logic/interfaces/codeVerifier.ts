export interface CodeVerifier {
  matches(code: string, storedHash: string): Promise<boolean>;
}
