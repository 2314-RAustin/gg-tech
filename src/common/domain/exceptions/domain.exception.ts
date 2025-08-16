export default class DomainException extends Error {
  constructor(
    public name: string,
    public message: string,
    public stack?: string,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.message = message;

    if (stack) {
      this.stack = stack;
    }
  }
}
