import { Injectable } from '@nestjs/common';

@Injectable()
export class NamespaceService {
  generateFilename(
    city: string,
    postcode: string = 'NO_POSTCODE',
    street: string = 'NO_STREET',
  ): {
    filename: string;
    city: string;
  } {
    const safePostcode = postcode.replace(/\s+/g, '-');

    const streetWithoutNumber = street.replace(/^\d+\s*/, '');

    const safeStreet = streetWithoutNumber
      .replace(/[’']/g, '')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

    return { filename: `${safePostcode}__${safeStreet}.json`, city };
  }
}
