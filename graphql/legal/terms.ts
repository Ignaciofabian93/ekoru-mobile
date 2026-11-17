import { gql } from "@apollo/client";

/** The terms in force, as blocks of plain text (LEG-1). Public. */
export const CURRENT_TERMS = gql`
  query CurrentTerms($language: Language) {
    currentTerms(language: $language) {
      version
      publishedAt
      language
      title
      summary
      blocks {
        kind
        text
      }
    }
  }
`;

/** Just the version in force: what the sign-up form says it accepted. */
export const CURRENT_TERMS_VERSION = gql`
  query CurrentTermsVersion {
    currentTerms {
      version
    }
  }
`;

/** Whether the signed-in account has to accept the terms in force. */
export const MY_TERMS_STATUS = gql`
  query MyTermsStatus($language: Language) {
    myTermsStatus(language: $language) {
      currentVersion
      acceptedVersion
      mustAccept
      summary
    }
  }
`;

export const ACCEPT_TERMS = gql`
  mutation AcceptTerms($version: Int!, $language: Language) {
    acceptTerms(version: $version, language: $language) {
      currentVersion
      acceptedVersion
      mustAccept
      summary
    }
  }
`;

export type TermsBlockKind = "HEADING" | "SUBHEADING" | "PARAGRAPH" | "LIST_ITEM";

export interface TermsDocument {
  version: number;
  publishedAt: string;
  language: string;
  title: string;
  summary: string | null;
  blocks: { kind: TermsBlockKind; text: string }[];
}

export interface TermsStatus {
  currentVersion: number | null;
  acceptedVersion: number | null;
  mustAccept: boolean;
  summary: string | null;
}
