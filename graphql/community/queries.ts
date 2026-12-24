import { gql } from "@apollo/client";

export const GET_COMMUNITY_CATALOG = gql`
  query GetCommunityCatalog($language: Language = ES) {
    getCommunityCatalog(language: $language) {
      id
      category
      slug
      description
      subcategories {
        id
        subcategory
        slug
        description
      }
    }
  }
`;

export const GET_COMMUNITY_CATEGORY_BY_SLUG = gql`
  query GetCommunityCategoryBySlug($slug: String!, $language: Language!) {
    getCommunityCategoryBySlug(slug: $slug, language: $language) {
      id
      translation {
        id
        category
        slug
        description
      }
      subcategories {
        id
        translation {
          id
          subCategory
          slug
          description
        }
      }
    }
  }
`;

export const GET_COMMUNITY_SUBCATEGORY_BY_SLUG = gql`
  query GetCommunitySubCategoryBySlug($slug: String!, $language: Language) {
    getCommunitySubCategoryBySlug(slug: $slug, language: $language) {
      id
      translation {
        id
        subCategory
        slug
        description
      }
    }
  }
`;

/** Upcoming events and workshops, soonest first. */
export const GET_COMMUNITY_EVENTS = gql`
  query GetCommunityEvents(
    $page: Int = 1
    $pageSize: Int = 12
    $communityCategoryId: Int
    $communitySubCategoryId: Int
  ) {
    communityEvents(
      page: $page
      pageSize: $pageSize
      communityCategoryId: $communityCategoryId
      communitySubCategoryId: $communitySubCategoryId
    ) {
      nodes {
        id
        title
        content
        coverImage
        startDate
        capacity
        registrationCount
        remainingCapacity
        organizerId
        locationType
        address
        countyName
        cityName
        onlineUrl
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_MY_EVENT_REGISTRATIONS = gql`
  query GetMyEventRegistrations {
    myCommunityEventRegistrations(page: 1, pageSize: 100) {
      nodes {
        id
        communityPostId
      }
    }
  }
`;
