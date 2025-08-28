import { EnumValueObject } from '@common/domain/value-object/primitives/enum-value-object';

export enum PlatformStatusEnum {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export class Status extends EnumValueObject<PlatformStatusEnum> {
  constructor(value: PlatformStatusEnum) {
    super(value, Object.values(PlatformStatusEnum));
  }

  protected throwErrorForInvalidValue(value: PlatformStatusEnum): void {
    if (!this.isValidStatus(value)) {
      throw new Error(`Invalid PlatformStatus value: ${value}`);
    }
  }

  private isValidStatus(value: string | PlatformStatusEnum): boolean {
    return Object.values(PlatformStatusEnum).includes(value as PlatformStatusEnum);
  }

  public isActive(): boolean {
    return this._value === PlatformStatusEnum.ACTIVE;
  }

  public isInactive(): boolean {
    return this._value === PlatformStatusEnum.INACTIVE;
  }

  public equals(other: Status): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this._value;
  }

  public get value(): PlatformStatusEnum {
    return this._value;
  }
}
