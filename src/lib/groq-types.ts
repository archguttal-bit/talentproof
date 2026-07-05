export class GroqError extends Error {
  constructor(
    message: string,
    public status?: number,
    public retryable: boolean = true
  ) {
    super(message);
    this.name = "GroqError";
  }
}
