import { getGarden } from "../data/garden.ts";
import { listPlants } from "../data/plants.ts";
import { PlantListClient } from "./PlantListClient.tsx";

export async function PlantList() {
  const [plants, garden] = await Promise.all([listPlants(), getGarden()]);

  return <PlantListClient plants={plants} garden={garden} />;
}
