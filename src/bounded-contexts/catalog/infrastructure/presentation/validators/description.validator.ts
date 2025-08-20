import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'isValidDescription', async: false })
export class IsValidDescriptionConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, _args: ValidationArguments): boolean {
    if (!value) return true; // Optional field

    if (typeof value !== 'string') {
      return false;
    }

    if (value.trim().length < 10) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments): string {
    const value = args.value as unknown;
    
    if (typeof value !== 'string') {
      return 'Description must be a string';
    }

    if (value.trim().length < 10) {
      return 'Platform description must contain at least 10 meaningful characters';
    }

    return 'Description is invalid';
  }
}

export function IsValidDescription(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidDescriptionConstraint,
    });
  };
}