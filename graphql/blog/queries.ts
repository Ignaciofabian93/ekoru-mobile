import { gql } from "@apollo/client";

export const GET_BLOG_CATALOG = gql`
  query GetBlogCatalog($language: Language = ES) {
    getBlogCatalog(language: $language) {
      id
      name
      description
      slug
    }
  }
`;

export const GET_BLOG_POSTS_BY_CATEGORY = gql`
  query GetBlogPostsByCategory(
    $categorySlug: String!
    $language: Language!
    $page: Int = 1
    $pageSize: Int = 12
  ) {
    getBlogPostsByCategory(
      categorySlug: $categorySlug
      language: $language
      page: $page
      pageSize: $pageSize
    ) {
      nodes {
        id
        coverImage
        likes
        publishedAt
        translation {
          id
          title
          slug
          excerpt
        }
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_BLOG_POST_BY_SLUG = gql`
  query GetBlogPostBySlug($slug: String!, $language: Language!) {
    getBlogPostBySlug(slug: $slug, language: $language) {
      id
      coverImage
      likes
      publishedAt
      translation {
        id
        title
        slug
        excerpt
        content
      }
    }
  }
`;
