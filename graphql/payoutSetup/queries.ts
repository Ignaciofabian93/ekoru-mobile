import { gql } from "@apollo/client";

/** The business's Mercado Pago connection, without its tokens. */
export const MY_STORE_PAYMENT_SETUP = gql`
  query MyStorePaymentSetup {
    myStorePaymentSetup {
      connected
      needsReconnect
      accountId
      commissionRate
    }
  }
`;
