interface Offered {
  isActive?: boolean;
  soldAt?: string | null;
}

/** Its owner took it off the catalog; whoever has the link still gets there. */
export const isPaused = ({ isActive, soldAt }: Offered): boolean => isActive === false && !soldAt;
