export class LaunchDate {
  public readonly value: Date;

  constructor(value: Date | string) {
    const date = value instanceof Date ? value : new Date(value);
    this.ensureValidLaunchDate(date);
    this.value = date;
  }

  private ensureValidLaunchDate(date: Date): void {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      throw new Error('Launch date must be a valid date');
    }

    const now = new Date();
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(now.getFullYear() + 1);

    if (date > oneYearFromNow) {
      throw new Error('Launch date cannot be more than 1 year in the future');
    }

    // Opcional: validar que no sea demasiado antigua (por ejemplo, antes de 1990)
    const minimumDate = new Date('1990-01-01');
    if (date < minimumDate) {
      throw new Error('Launch date cannot be before 1990');
    }
  }
}
