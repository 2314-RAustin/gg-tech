import { EnumValueObject } from '@common/domain/value-object/primitives/enum-value-object';

export enum PlatformStatusEnum {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  DEPRECATED = 'DEPRECATED',
}

// Business rules for platform status
export class Status extends EnumValueObject<PlatformStatusEnum> {
  constructor(value: PlatformStatusEnum) {
    super(value, Object.values(PlatformStatusEnum));
    this.ensureValidStatus(value);
  }

  get value(): PlatformStatusEnum {
    return this._value;
  }

  private ensureValidStatus(value: PlatformStatusEnum): void {
    this.ensureIsRequired(value);
    this.ensureIsValidStatusValue(value);
  }

  private ensureIsRequired(value: PlatformStatusEnum): void {
    if (!value) {
      throw new Error('The platform status is required and cannot be empty.');
    }
  }

  private ensureIsValidStatusValue(value: PlatformStatusEnum): void {
    if (!this.isValidStatus(value)) {
      throw new Error(
        `Invalid platform status value: ${value}. Valid values: ${Object.values(PlatformStatusEnum).join(', ')}`,
      );
    }
  }

  protected throwErrorForInvalidValue(value: PlatformStatusEnum): void {
    throw new Error(
      `Invalid platform status value: ${value}. Valid values: ${Object.values(PlatformStatusEnum).join(', ')}`,
    );
  }

  private isValidStatus(value: string | PlatformStatusEnum): boolean {
    return Object.values(PlatformStatusEnum).includes(value as PlatformStatusEnum);
  }

  // Business logic methods
  public isActive(): boolean {
    return this._value === PlatformStatusEnum.ACTIVE;
  }

  public isInactive(): boolean {
    return this._value === PlatformStatusEnum.INACTIVE;
  }

  public isInMaintenance(): boolean {
    return this._value === PlatformStatusEnum.MAINTENANCE;
  }

  public isDeprecated(): boolean {
    return this._value === PlatformStatusEnum.DEPRECATED;
  }

  public canAcceptNewMovies(): boolean {
    return this.isActive();
  }

  public canShowContent(): boolean {
    return this.isActive() || this.isInMaintenance();
  }

  public requiresUserNotification(): boolean {
    return this.isInMaintenance() || this.isDeprecated();
  }

  public equals(other: Status): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this._value;
  }

  // Static factory methods for common statuses
  public static active(): Status {
    return new Status(PlatformStatusEnum.ACTIVE);
  }

  public static inactive(): Status {
    return new Status(PlatformStatusEnum.INACTIVE);
  }

  public static maintenance(): Status {
    return new Status(PlatformStatusEnum.MAINTENANCE);
  }

  public static deprecated(): Status {
    return new Status(PlatformStatusEnum.DEPRECATED);
  }
}
