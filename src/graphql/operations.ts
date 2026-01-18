import { gql } from "@apollo/client";

export const GET_POKEMONS = gql`
  query GetPokemons(
    $page: Int
    $limit: Int
    $sortBy: String
    $sortOrder: String
    $name: String
    $minHeight: Int
    $maxHeight: Int
    $minWeight: Int
    $maxWeight: Int
  ) {
    pokemons(
      page: $page
      limit: $limit
      sortBy: $sortBy
      sortOrder: $sortOrder
      name: $name
      minHeight: $minHeight
      maxHeight: $maxHeight
      minWeight: $minWeight
      maxWeight: $maxWeight
    ) {
      data {
        id
        pokeApiId
        name
        height
        weight
        imageUrl
        isCustom
        createdAt
        updatedAt
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const GET_POKEMON = gql`
  query GetPokemon($id: ID!) {
    pokemon(id: $id) {
      id
      pokeApiId
      name
      height
      weight
      imageUrl
      isCustom
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_POKEMON = gql`
  mutation CreatePokemon(
    $name: String!
    $height: Int!
    $weight: Int!
    $imageUrl: String
  ) {
    createPokemon(
      name: $name
      height: $height
      weight: $weight
      imageUrl: $imageUrl
    ) {
      id
      name
      height
      weight
      imageUrl
      isCustom
    }
  }
`;

export const UPDATE_POKEMON = gql`
  mutation UpdatePokemon(
    $id: ID!
    $name: String
    $height: Int
    $weight: Int
    $imageUrl: String
  ) {
    updatePokemon(
      id: $id
      name: $name
      height: $height
      weight: $weight
      imageUrl: $imageUrl
    ) {
      id
      name
      height
      weight
      imageUrl
      isCustom
    }
  }
`;

export const DELETE_POKEMON = gql`
  mutation DeletePokemon($id: ID!) {
    deletePokemon(id: $id)
  }
`;
