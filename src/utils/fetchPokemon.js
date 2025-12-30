export async function fetchPokemonData(offset = 0, limit = 10) {
  const response = await fetch(
    `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`
  );
  const data = await response.json();
  return data.results; // array of { name, url }
}
