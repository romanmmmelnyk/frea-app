import { Injectable, BadRequestException } from '@nestjs/common';
import axios from 'axios';
import slugify from 'slugify';

@Injectable()
export class AddressService {
  private async fetchFromNominatim(query: string): Promise<any[]> {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`;
    const { data } = await axios.get(url, {
      headers: { 'User-Agent': 'LocationAI/1.0' },
    });

    if (!data || data.length === 0) {
      throw new BadRequestException('Address not found in specified city');
    }

    return data;
  }

  private async fetchExactFromGoogle(query: string): Promise<any[]> {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&location_type=APPROXIMATE&key=${apiKey}`;
    const { data } = await axios.get(url);

    if (!data || !data.results || data.results.length === 0) {
      throw new BadRequestException('Address not found');
    }

    return data.results;
  }

  private extractAddressData(result: any) {
    // Google Maps result
    if (result.address_components) {
      const getComponent = (type: string) =>
        result.address_components.find((c) => c.types.includes(type))
          ?.long_name || null;

      const lat = result.geometry.location.lat;
      const lon = result.geometry.location.lng;
      const postcode = getComponent('postal_code');
      const cityName = getComponent('locality') || getComponent('postal_town');
      const street = getComponent('route') || 'unknown-street';
      // const borough =
      //     getComponent('administrative_area_level_2') ||  // Borough-level (Newham, Westminster)
      //     getComponent('sublocality') ||
      //     getComponent('neighborhood') ||
      //     null;

      const filename =
        postcode && cityName
          ? this.generateFilename(postcode, cityName, street)
          : null;

      return {
        lat,
        lon,
        postcode: postcode || null,
        city: cityName || null,
        street,
        display_name: result.formatted_address,
        filename,
        // borough: borough || null,
      };
    }

    // Nominatim result
    const addr = result.address || {};
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    const postcode = addr.postcode;
    const cityName = addr.city || addr.town || addr.village;
    const street =
      addr.road || addr.pedestrian || addr.neighbourhood || 'unknown-street';

    if (!postcode)
      throw new BadRequestException('Postal code not found for this location');
    if (!cityName)
      throw new BadRequestException('City not found in geocoding result');

    const filename = this.generateFilename(postcode, cityName, street);

    return {
      lat,
      lon,
      postcode,
      city: cityName,
      street,
      display_name: result.display_name,
      filename,
    };
  }

  private generateFilename(
    postcode: string,
    city: string,
    street: string,
  ): string {
    const pc = postcode.replace(/\s+/g, '-').toUpperCase();
    const citySlug = slugify(city, { lower: false, strict: true });
    const streetSlug = slugify(street, { lower: false, strict: true });
    return `${pc}__${citySlug}__${streetSlug}.json`;
  }

  async parseAddress(input: string, city: string) {
    if (!input)
      throw new BadRequestException('Input (address or postcode) is required');
    if (!city)
      throw new BadRequestException('City is required for disambiguation');

    const query = `${input}, ${city}`;

    const googleResults = await this.fetchExactFromGoogle(query);

    return this.extractAddressData(googleResults[0]);
  }

  async findAddress(input: string, city: string) {
    if (!input)
      throw new BadRequestException('Input (address or postcode) is required');
    if (!city)
      throw new BadRequestException('City is required for disambiguation');

    const query = `${input}, ${city}`;
    const results = await this.fetchFromNominatim(query);

    return results.map((result) => {
      const addr = result.address || {};
      return {
        lat: parseFloat(result.lat),
        lon: parseFloat(result.lon),
        display_name: result.display_name,
        postcode: addr.postcode || null,
        city: addr.city || addr.town || addr.village || null,
        borough: addr.suburb || addr.city_district || null,
        road: addr.road || addr.pedestrian || addr.neighbourhood || null,
        full_raw: addr,
      };
    });
  }
}
