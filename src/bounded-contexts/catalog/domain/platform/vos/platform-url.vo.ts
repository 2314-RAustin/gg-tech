export class PlatformUrl {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidUrl(value);
    this.value = value;
  }

  private ensureValidUrl(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error('Platform URL cannot be empty');
    }

    // Verificar que la URL comience con https://
    if (!value.startsWith('https://')) {
      throw new Error('Platform URL must start with https://');
    }

    // Validar formato de URL
    try {
      new URL(value);
    } catch {
      throw new Error('Platform URL must be a valid URL format');
    }

    // Verificar que tenga un dominio válido
    const url = new URL(value);
    if (!url.hostname || url.hostname.length < 3) {
      throw new Error('Platform URL must have a valid domain');
    }
  }
}
