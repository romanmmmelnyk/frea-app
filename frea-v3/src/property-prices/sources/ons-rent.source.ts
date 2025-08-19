import { Injectable } from '@nestjs/common';
import * as xlsx from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

interface RentEntry {
  average: number;
  updatedAt: string;
  source: string;
}

interface AreaRentData {
  rent: {
    all?: RentEntry;
    room?: RentEntry;
    studio?: RentEntry;
  };
}

@Injectable()
export class OnsRentSource {
  private readonly ONS_URL =
    'https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/1217896/PRMS_Q4_2023_tables.xlsx';

  private readonly SHEETS: Record<keyof AreaRentData['rent'], string> = {
    all: 'Table2.7',
    room: 'Table2.1',
    studio: 'Table2.2',
  };

  async fetchRentAverages(): Promise<Record<string, AreaRentData>> {
    const filePath = path.resolve(
      process.cwd(),
      'src/property-prices/data/latest-rent.xlsx',
    );
    const buffer = fs.readFileSync(filePath);
    const workbook = xlsx.read(buffer, { type: 'buffer' });

    const rentMap: Record<string, AreaRentData> = {};

    for (const [type, sheetName] of Object.entries(this.SHEETS)) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) {
        console.warn(`⚠️ Sheet "${sheetName}" not found.`);
        continue;
      }

      const rows = xlsx.utils.sheet_to_json<any[]>(sheet, { header: 1 });

      for (let i = 6; i < rows.length; i++) {
        const row = rows[i];

        const areaName = row[2]?.toString().trim();
        const median = parseFloat(row[6]);

        if (!areaName || isNaN(median)) continue;

        if (!rentMap[areaName]) {
          rentMap[areaName] = { rent: {} };
        }

        rentMap[areaName].rent[type as keyof AreaRentData['rent']] = {
          average: median,
          updatedAt: new Date().toISOString(),
          source: this.ONS_URL,
        };
      }
    }

    return rentMap;
  }
}
