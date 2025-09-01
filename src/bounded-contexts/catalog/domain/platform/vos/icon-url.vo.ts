import { URLValueObject } from '@common/domain/value-object/compounds/url.vo';

export const VALID_ICON_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.svg', '.ico', '.webp', '.gif'];
export const MAX_ICON_URL_LENGTH = 2048;
export const MIN_ICON_URL_LENGTH = 10;

// Business rules for platform icon URLs
export class IconURL extends URLValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidIconURL(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidIconURL(value: string): void {
    this.ensureValidLength(value);
    this.ensureValidIconExtension(value);
    this.ensureSecureProtocol(value);
  }

  private ensureValidLength(value: string): void {
    if (value.length < MIN_ICON_URL_LENGTH) {
      throw new Error(`The icon URL must be at least ${MIN_ICON_URL_LENGTH} characters long.`);
    }

    if (value.length > MAX_ICON_URL_LENGTH) {
      throw new Error(`The icon URL cannot exceed ${MAX_ICON_URL_LENGTH} characters.`);
    }
  }

  private ensureValidIconExtension(value: string): void {
    try {
      const url = new URL(value);
      const pathname = url.pathname.toLowerCase();

      const hasValidExtension = VALID_ICON_EXTENSIONS.some((ext) => pathname.endsWith(ext));

      if (!hasValidExtension) {
        throw new Error(
          `The icon URL must end with a valid icon extension. Supported extensions: ${VALID_ICON_EXTENSIONS.join(', ')}`,
        );
      }
    } catch (urlError) {
      if (urlError instanceof Error && urlError.message.includes('Supported extensions')) {
        throw urlError;
      }
      throw new Error('The icon URL format is invalid and cannot be parsed.');
    }
  }

  private ensureSecureProtocol(value: string): void {
    try {
      const url = new URL(value);

      if (url.protocol !== 'https:') {
        throw new Error('The icon URL must use HTTPS protocol for security reasons.');
      }
    } catch (urlError) {
      if (urlError instanceof Error && urlError.message.includes('HTTPS protocol')) {
        throw urlError;
      }
      throw new Error('Unable to validate icon URL protocol due to malformed URL.');
    }
  }

  // Helper methods for business logic
  public isSVG(): boolean {
    return this._value.toLowerCase().endsWith('.svg');
  }

  public isPNG(): boolean {
    return this._value.toLowerCase().endsWith('.png');
  }

  public isICO(): boolean {
    return this._value.toLowerCase().endsWith('.ico');
  }

  public isVectorIcon(): boolean {
    return this.isSVG();
  }

  public isRasterIcon(): boolean {
    return !this.isSVG();
  }
}
