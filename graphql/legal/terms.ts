import { gql } from "@apollo/client";

/** The terms in force, as blocks of plain text. */
export const CURRENT_TERMS = gql`
  query CurrentTerms($language: Language) {
    currentTerms(language: $language) {
      version
      publishedAt
      title
      blocks {
        kind
        text
      }
    }
  }
`;

/** Only the version, which sign-up says it accepted. */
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

type TermsBlockKind = "HEADING" | "SUBHEADING" | "PARAGRAPH" | "LIST_ITEM";

export interface TermsDocument {
  version: number;
  publishedAt: string;
  title: string;
  blocks: { kind: TermsBlockKind; text: string }[];
}

export interface TermsStatus {
  currentVersion: number | null;
  acceptedVersion: number | null;
  mustAccept: boolean;
  summary: string | null;
}
