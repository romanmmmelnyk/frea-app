export function extractUKPostcode(addressComponents: any[]): string {
  const postcodeComponent = addressComponents.find(component => 
    component.types.includes('postal_code')
  );
  
  if (postcodeComponent) {
    return postcodeComponent.long_name;
  }
  
  const postcodeRegex = /[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2}/i;
  return '';
}

export function reverseGeocodeWithPostcode(
  geocoder: any,
  lat: number,
  lng: number
): Promise<{ formattedAddress: string; postcode: string }> {
  return new Promise((resolve, reject) => {
    geocoder.geocode(
      { location: { lat, lng } },
      (results: any, status: any) => {
        if (status === 'OK' && results && results[0]) {
          const formattedAddress = results[0].formatted_address;
          const postcode = extractUKPostcode(results[0].address_components);
          
          resolve({ formattedAddress, postcode });
        } else {
          reject(new Error('Geocoding failed'));
        }
      }
    );
  });
}
