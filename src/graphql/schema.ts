export const typeDefs = `#graphql
  type Pokemon {
    id: ID!
    pokeApiId: Int
    name: String!
    height: Int!
    weight: Int!
    imageUrl: String
    isCustom: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type PaginatedPokemon {
    data: [Pokemon!]!
    pagination: Pagination!
  }

  type Pagination {
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
  }

  type Query {
    pokemon(id: ID!): Pokemon
    pokemons(
      page: Int
      limit: Int
      sortBy: String
      sortOrder: String
      name: String
      minHeight: Int
      maxHeight: Int
      minWeight: Int
      maxWeight: Int
    ): PaginatedPokemon!
  }

  type Mutation {
    createPokemon(
      name: String!
      height: Int!
      weight: Int!
      imageUrl: String
    ): Pokemon!

    updatePokemon(
      id: ID!
      name: String
      height: Int
      weight: Int
      imageUrl: String
    ): Pokemon!

    deletePokemon(id: ID!): Boolean!
  }
`;
