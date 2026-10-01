import { Injectable } from '@nestjs/common';

export interface InvestmentAnalysis {
  grossYield: number;
  netYield: number;
  monthlyCashFlow: number;
  annualCashFlow: number;

  breakEvenYears: number;
  monthlyBreakEven: number;

  fiveYearROI: number;
  tenYearROI: number;

  riskLevel: 'Low' | 'Medium' | 'High';
  riskFactors: string[];

  recommendation: 'Excellent' | 'Good' | 'Average' | 'Poor' | 'Avoid';
  reasoning: string[];

  dataReliability: 'High' | 'Medium' | 'Low';
  missingData: string[];
}

export interface InvestmentInputs {
  purchasePrice: number;
  monthlyRent: number;
  annualExpenses: number;
  expectedAppreciation: number;
  holdingPeriod: number;
  depositPercentage: number;
  interestRate: number;
}

@Injectable()
export class InvestmentService {
  calculateInvestmentReturns(
    purchasePrice: number,
    monthlyRent: number,
    area: string,
    city: string,
    propertyType: string = 'unknown',
  ): InvestmentAnalysis {
    console.log(
      `\x1b[1m\x1b[34m💰 Calculating investment returns for ${propertyType} in ${area}, ${city}\x1b[0m`,
    );

    if (!purchasePrice || !monthlyRent) {
      return this.createErrorAnalysis('Missing price or rent data');
    }

    if (purchasePrice <= 0 || monthlyRent <= 0) {
      return this.createErrorAnalysis('Invalid price or rent values');
    }

    const annualRent = monthlyRent * 12;
    const annualExpenses = this.calculateAnnualExpenses(
      purchasePrice,
      monthlyRent,
      area,
      city,
    );

    const grossYield = (annualRent / purchasePrice) * 100;
    const netYield = ((annualRent - annualExpenses) / purchasePrice) * 100;

    const monthlyCashFlow = monthlyRent - annualExpenses / 12;
    const annualCashFlow = annualRent - annualExpenses;

    const breakEvenYears =
      annualExpenses > 0 ? purchasePrice / annualCashFlow : 0;
    const monthlyBreakEven = annualExpenses / 12;

    const expectedAppreciation = this.getExpectedAppreciation(area, city);
    const fiveYearROI = this.calculateProjectedROI(
      purchasePrice,
      annualCashFlow,
      expectedAppreciation,
      5,
    );
    const tenYearROI = this.calculateProjectedROI(
      purchasePrice,
      annualCashFlow,
      expectedAppreciation,
      10,
    );

    const riskLevel = this.assessRiskLevel(
      grossYield,
      netYield,
      monthlyCashFlow,
      area,
      city,
    );
    const riskFactors = this.identifyRiskFactors(
      grossYield,
      netYield,
      monthlyCashFlow,
      area,
      city,
    );

    const recommendation = this.generateRecommendation(
      grossYield,
      netYield,
      monthlyCashFlow,
      riskLevel,
    );
    const reasoning = this.generateReasoning(
      grossYield,
      netYield,
      monthlyCashFlow,
      area,
      city,
      riskLevel,
    );

    const dataReliability = this.assessDataReliability(
      purchasePrice,
      monthlyRent,
      area,
      city,
    );
    const missingData = this.identifyMissingData(
      purchasePrice,
      monthlyRent,
      area,
      city,
    );

    const result: InvestmentAnalysis = {
      grossYield: Math.round(grossYield * 100) / 100,
      netYield: Math.round(netYield * 100) / 100,
      monthlyCashFlow: Math.round(monthlyCashFlow * 100) / 100,
      annualCashFlow: Math.round(annualCashFlow * 100) / 100,
      breakEvenYears: Math.round(breakEvenYears * 100) / 100,
      monthlyBreakEven: Math.round(monthlyBreakEven * 100) / 100,
      fiveYearROI: Math.round(fiveYearROI * 100) / 100,
      tenYearROI: Math.round(tenYearROI * 100) / 100,
      riskLevel,
      riskFactors,
      recommendation,
      reasoning,
      dataReliability,
      missingData,
    };

    console.log(
      `\x1b[1m\x1b[34m💰 Investment Analysis Complete: ${result.recommendation} investment, ${result.netYield}% net yield\x1b[0m`,
    );
    return result;
  }

  private calculateAnnualExpenses(
    purchasePrice: number,
    monthlyRent: number,
    area: string,
    city: string,
  ): number {
    const baseExpenses = purchasePrice * 0.025;

    let locationMultiplier = 1.0;

    if (city === 'London') {
      locationMultiplier = 1.3;

      if (
        [
          'Westminster',
          'Kensington and Chelsea',
          'Camden',
          'Islington',
        ].includes(area)
      ) {
        locationMultiplier = 1.5;
      }
    } else if (
      ['Manchester', 'Birmingham', 'Leeds', 'Liverpool', 'Newcastle'].includes(
        city,
      )
    ) {
      locationMultiplier = 1.1;
    } else {
      locationMultiplier = 0.9;
    }

    let propertyMultiplier = 1.0;
    if (area === 'Westminster' || area === 'Kensington and Chelsea') {
      propertyMultiplier = 1.2;
    }

    const adjustedExpenses =
      baseExpenses * locationMultiplier * propertyMultiplier;

    const maxExpenses = monthlyRent * 12 * 0.8;
    return Math.min(adjustedExpenses, maxExpenses);
  }

  private getExpectedAppreciation(area: string, city: string): number {
    let baseRate = 0.035;

    if (city === 'London') {
      baseRate = 0.045;

      if (
        [
          'Westminster',
          'Kensington and Chelsea',
          'Camden',
          'Islington',
        ].includes(area)
      ) {
        baseRate = 0.055;
      } else if (
        ['Hackney', 'Tower Hamlets', 'Southwark', 'Lambeth'].includes(area)
      ) {
        baseRate = 0.05;
      }
    } else if (['Manchester', 'Birmingham', 'Leeds'].includes(city)) {
      baseRate = 0.04;
    } else if (['Liverpool', 'Newcastle', 'Sheffield'].includes(city)) {
      baseRate = 0.035;
    } else {
      baseRate = 0.03;
    }

    return baseRate * 0.8;
  }

  private calculateProjectedROI(
    purchasePrice: number,
    annualCashFlow: number,
    appreciationRate: number,
    years: number,
  ): number {
    const futureValue = purchasePrice * Math.pow(1 + appreciationRate, years);

    const totalCashFlow = annualCashFlow * years;

    const totalReturn = futureValue - purchasePrice + totalCashFlow;

    return (totalReturn / purchasePrice) * 100;
  }

  private assessRiskLevel(
    grossYield: number,
    netYield: number,
    monthlyCashFlow: number,
    area: string,
    city: string,
  ): 'Low' | 'Medium' | 'High' {
    let riskScore = 0;

    if (grossYield >= 6.0)
      riskScore += 0;
    else if (grossYield >= 4.5)
      riskScore += 1;
    else if (grossYield >= 3.0)
      riskScore += 2;
    else riskScore += 3;

    if (monthlyCashFlow > 0)
      riskScore += 0;
    else if (monthlyCashFlow > -500)
      riskScore += 1;
    else if (monthlyCashFlow > -1000)
      riskScore += 2;
    else riskScore += 3;

    if (
      city === 'London' &&
      ['Westminster', 'Kensington and Chelsea', 'Camden'].includes(area)
    ) {
      riskScore += 0;
    } else if (city === 'London') {
      riskScore += 1;
    } else if (['Manchester', 'Birmingham', 'Leeds'].includes(city)) {
      riskScore += 1;
    } else {
      riskScore += 2;
    }

    if (riskScore <= 1) return 'Low';
    if (riskScore <= 3) return 'Medium';
    return 'High';
  }

  private identifyRiskFactors(
    grossYield: number,
    netYield: number,
    monthlyCashFlow: number,
    area: string,
    city: string,
  ): string[] {
    const factors: string[] = [];

    if (grossYield < 4.0) {
      factors.push('Low rental yield may indicate overpriced property');
    }

    if (netYield < 2.0) {
      factors.push('Low net yield suggests high expenses or low rent');
    }

    if (monthlyCashFlow < 0) {
      factors.push('Negative cash flow requires additional investment');
    }

    if (monthlyCashFlow < -1000) {
      factors.push('Large negative cash flow indicates poor investment');
    }

    if (city !== 'London' && grossYield < 5.0) {
      factors.push('Regional properties typically need higher yields');
    }

    if (area === 'Newham' || area === 'Barking and Dagenham') {
      factors.push('East London areas may have higher volatility');
    }

    return factors;
  }

  private generateRecommendation(
    grossYield: number,
    netYield: number,
    monthlyCashFlow: number,
    riskLevel: string,
  ): 'Excellent' | 'Good' | 'Average' | 'Poor' | 'Avoid' {
    if (
      grossYield >= 6.0 &&
      netYield >= 4.0 &&
      monthlyCashFlow > 0 &&
      riskLevel === 'Low'
    ) {
      return 'Excellent';
    }

    if (
      grossYield >= 5.0 &&
      netYield >= 3.0 &&
      monthlyCashFlow > -200 &&
      riskLevel !== 'High'
    ) {
      return 'Good';
    }

    if (grossYield >= 4.0 && netYield >= 2.0 && monthlyCashFlow > -500) {
      return 'Average';
    }

    if (grossYield >= 3.0 && netYield >= 1.0 && monthlyCashFlow > -1000) {
      return 'Poor';
    }

    return 'Avoid';
  }

  private generateReasoning(
    grossYield: number,
    netYield: number,
    monthlyCashFlow: number,
    area: string,
    city: string,
    riskLevel: string,
  ): string[] {
    const reasons: string[] = [];

    if (grossYield >= 6.0) {
      reasons.push('Strong rental yield indicates good income potential');
    } else if (grossYield >= 4.5) {
      reasons.push('Competitive rental yield for the area');
    } else {
      reasons.push('Below-average rental yield may limit returns');
    }

    if (netYield >= 3.0) {
      reasons.push('Healthy net yield after expenses');
    } else if (netYield >= 2.0) {
      reasons.push('Moderate net yield with room for improvement');
    } else {
      reasons.push('Low net yield suggests high costs or low rent');
    }

    if (monthlyCashFlow > 0) {
      reasons.push('Positive cash flow provides immediate returns');
    } else if (monthlyCashFlow > -500) {
      reasons.push('Manageable negative cash flow for growth areas');
    } else {
      reasons.push(
        'Significant negative cash flow requires careful consideration',
      );
    }

    if (city === 'London') {
      reasons.push('London location offers long-term growth potential');
    } else if (['Manchester', 'Birmingham', 'Leeds'].includes(city)) {
      reasons.push('Major city location with good fundamentals');
    } else {
      reasons.push('Regional location may have different growth patterns');
    }

    if (riskLevel === 'Low') {
      reasons.push('Low risk profile suitable for conservative investors');
    } else if (riskLevel === 'Medium') {
      reasons.push('Moderate risk with potential for higher returns');
    } else {
      reasons.push(
        'Higher risk may offer growth potential for experienced investors',
      );
    }

    return reasons;
  }

  private assessDataReliability(
    purchasePrice: number,
    monthlyRent: number,
    area: string,
    city: string,
  ): 'High' | 'Medium' | 'Low' {
    if (purchasePrice > 0 && monthlyRent > 0 && area && city) {
      if (city === 'London' && area !== 'unknown') {
        return 'High';
      } else if (
        [
          'Manchester',
          'Birmingham',
          'Leeds',
          'Liverpool',
          'Newcastle',
        ].includes(city)
      ) {
        return 'Medium';
      } else {
        return 'Medium';
      }
    }
    return 'Low';
  }

  private identifyMissingData(
    purchasePrice: number,
    monthlyRent: number,
    area: string,
    city: string,
  ): string[] {
    const missing: string[] = [];

    if (!purchasePrice || purchasePrice <= 0) {
      missing.push('Purchase price data');
    }

    if (!monthlyRent || monthlyRent <= 0) {
      missing.push('Rental data');
    }

    if (!area || area === 'unknown') {
      missing.push('Area/borough information');
    }

    if (!city) {
      missing.push('City information');
    }

    return missing;
  }

  private createErrorAnalysis(error: string): InvestmentAnalysis {
    return {
      grossYield: 0,
      netYield: 0,
      monthlyCashFlow: 0,
      annualCashFlow: 0,
      breakEvenYears: 0,
      monthlyBreakEven: 0,
      fiveYearROI: 0,
      tenYearROI: 0,
      riskLevel: 'High',
      riskFactors: [error],
      recommendation: 'Avoid',
      reasoning: ['Insufficient data for reliable analysis'],
      dataReliability: 'Low',
      missingData: [error],
    };
  }
}

