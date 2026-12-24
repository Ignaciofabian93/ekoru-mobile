import { GET_MY_IMPACT, GET_MY_IMPACT_MONTHS, GET_MY_IMPACT_YEARS } from "@/graphql/impact/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import useStableQuery from "@/hooks/useStableQuery";
import { useState } from "react";
import { impactYears, type ImpactMonth, type ImpactYear } from "../utils/impact";

/** What the seller saved in a year: this one, until they pick another. */
export default function useImpactYear() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const language = useApiLanguage();
  const recorded = useStableQuery<{ myImpactYears: number[] }>(GET_MY_IMPACT_YEARS);
  const { data, loading, error, refetch } = useStableQuery<{ myImpactYear: ImpactYear }>(GET_MY_IMPACT, {
    variables: { year, language },
  });
  const monthly = useStableQuery<{ myImpactYear: { byMonth: ImpactMonth[] } }>(GET_MY_IMPACT_MONTHS, {
    variables: { year },
  });

  return {
    year,
    setYear,
    years: impactYears(recorded.data?.myImpactYears ?? [], currentYear),
    impact: data?.myImpactYear,
    months: monthly.data?.myImpactYear.byMonth,
    loading,
    error,
    refetch,
  };
}
