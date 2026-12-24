import { gql } from "@apollo/client";

/** The years the seller has something recorded in. */
export const GET_MY_IMPACT_YEARS = gql`
  query GetMyImpactYears {
    myImpactYears
  }
`;

/** What the seller saved in a year, the current one by default. */
export const GET_MY_IMPACT = gql`
  query GetMyImpact($year: Int, $language: Language) {
    myImpactYear(year: $year, topItems: 5, language: $language) {
      year
      totalCo2SavingsKG
      totalWaterSavingsLT
      totalItems
      salesCount
      exchangesCount
      co2Messages
      waterMessages
      byCategory {
        productCategoryId
        categoryName
        itemCount
        co2SavingsKG
        waterSavingsLT
      }
      topItems {
        productName
        kind
        role
        co2SavingsKG
        occurredAt
      }
    }
  }
`;

/** The same year month by month; apart, so an API that doesn't have it yet only leaves the chart out. */
export const GET_MY_IMPACT_MONTHS = gql`
  query GetMyImpactMonths($year: Int) {
    myImpactYear(year: $year, topItems: 0) {
      year
      byMonth {
        month
        co2SavingsKG
        waterSavingsLT
      }
    }
  }
`;
