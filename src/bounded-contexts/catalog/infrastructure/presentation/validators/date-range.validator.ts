import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'isValidDateRange', async: false })
export class IsValidDateRangeConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, _args: ValidationArguments): boolean {
    if (!value) return true; // Optional field

    // Accept both string and Date objects
    let dateToCheck: Date;

    if (value instanceof Date) {
      dateToCheck = value;
    } else if (typeof value === 'string') {
      dateToCheck = new Date(value);
    } else {
      return false;
    }

    // Check if it's a valid date
    if (isNaN(dateToCheck.getTime())) {
      return false;
    }

    const now = new Date();
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(now.getFullYear() + 1);

    // Check if date is too far in the future
    if (dateToCheck > oneYearFromNow) {
      return false;
    }

    // Check if date is before 1990
    const minimumDate = new Date('1990-01-01');
    if (dateToCheck < minimumDate) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments): string {
    const value = args.value as unknown;

    // Accept both string and Date objects
    let dateToCheck: Date;

    if (value instanceof Date) {
      dateToCheck = value;
    } else if (typeof value === 'string') {
      dateToCheck = new Date(value);
    } else {
      return 'Launch date must be a valid date';
    }

    if (isNaN(dateToCheck.getTime())) {
      return 'Launch date must be a valid date in ISO format (YYYY-MM-DD)';
    }

    const now = new Date();
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(now.getFullYear() + 1);

    if (dateToCheck > oneYearFromNow) {
      return 'Launch date cannot be more than 1 year in the future';
    }

    const minimumDate = new Date('1990-01-01');
    if (dateToCheck < minimumDate) {
      return 'Launch date cannot be before 1990';
    }

    return 'Launch date is invalid';
  }
}

export function IsValidDateRange(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidDateRangeConstraint,
    });
  };
}
