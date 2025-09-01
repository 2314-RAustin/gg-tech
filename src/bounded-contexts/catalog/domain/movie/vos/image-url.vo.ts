import { InvalidImageUrlException } from '@catalog/domain/movie/exceptions/invalid-image-url.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MAX_URL_LENGTH = 2048; // Standard maximum URL length
export const MIN_URL_LENGTH = 10; // Minimum viable URL length

// Business rules for image URLs
const VALID_PROTOCOLS = ['http:', 'https:'];
const VALID_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
const URL_PATTERN = /^https?:\/\/[\w.-]+/; // Simplified URL validation

export class ImageURL extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidImageURL(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidImageURL(value: string): void {
    this.ensureIsRequired(value);
    this.ensureValidLength(value);
    this.ensureValidFormat(value);
    this.ensureValidProtocol(value);
    this.ensureValidImageExtension(value);
  }

  private ensureIsRequired(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new InvalidImageUrlException('The image URL is required and cannot be empty.');
    }
  }

  private ensureValidLength(value: string): void {
    if (value.length < MIN_URL_LENGTH) {
      throw new InvalidImageUrlException(
        `The image URL must be at least ${MIN_URL_LENGTH} characters long.`,
      );
    }

    if (value.length > MAX_URL_LENGTH) {
      throw new InvalidImageUrlException(
        `The image URL cannot exceed ${MAX_URL_LENGTH} characters.`,
      );
    }
  }

  private ensureValidFormat(value: string): void {
    if (!URL_PATTERN.test(value)) {
      throw new InvalidImageUrlException(
        'The image URL format is invalid. It must be a valid HTTP or HTTPS URL.',
      );
    }
  }

  private ensureValidProtocol(value: string): void {
    try {
      const url = new URL(value);
      if (!VALID_PROTOCOLS.includes(url.protocol)) {
        throw new InvalidImageUrlException(
          `The image URL must use HTTP or HTTPS protocol. Current protocol: ${url.protocol}`,
        );
      }
    } catch {
      throw new InvalidImageUrlException('The image URL is malformed and cannot be parsed.');
    }
  }

  private ensureValidImageExtension(value: string): void {
    try {
      const url = new URL(value);
      const pathname = url.pathname.toLowerCase();

      // Check if the URL ends with a valid image extension
      const hasValidExtension = VALID_IMAGE_EXTENSIONS.some((ext) => pathname.endsWith(ext));

      if (!hasValidExtension) {
        throw new InvalidImageUrlException(
          `The image URL must end with a valid image extension. Supported extensions: ${VALID_IMAGE_EXTENSIONS.join(', ')}`,
        );
      }
    } catch (error) {
      if (error instanceof InvalidImageUrlException) {
        throw error;
      }
      throw new InvalidImageUrlException(
        'Unable to validate image extension due to malformed URL.',
      );
    }
  }
}
