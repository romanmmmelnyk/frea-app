export interface CrimeDataResponse {
  monthUsed: string;
  latestAvailableMonth: string;
  totalCrimes: number;
  byType: { type: string; count: number }[];
  highlights: {
    bicycle_theft: number;
    vehicle_crime: number;
    burglary: number;
    robbery: number;
    violent_crime: number;
  };
  riskLevel: 'Low' | 'Medium' | 'High';
  confidence: number;
  cached: boolean;
  notes?: string[];
}

export interface PoliceUkCrimeResponse {
  category: string;
  location: {
    latitude: string;
    longitude: string;
  };
}

export interface FallbackResult {
  crimeData: PoliceUkCrimeResponse[];
  backoffHappened: boolean;
  monthUsed: string;
  notes: string[];
}
