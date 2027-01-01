import { sValidator } from "@hono/standard-validator";
import { type } from "arktype";
import { Hono } from "hono";
import {
  addPlant,
  classifyPlant,
  delayPlant,
  deletePlant,
  deleteWatering,
  getWateringHistory,
  updatePlant,
  updateWatering,
  waterPlant,
} from "../data/plants.ts";

const nonEmpty = "string.trim |> string > 0";
const location = "'indoor' | 'outdoor'";
const editPlantSchema = type({ "name?": nonEmpty, "location?": location });
const addPlantSchema = type({ name: nonEmpty, "location?": location });
const wateringSchema = type({ fertilized: "boolean" });
const delaySchema = type({ numDays: "number.integer > 0" });
const classifySchema = type({ species: nonEmpty });
const editWateringSchema = type({ "fertilized?": "boolean", "repot?": "boolean" });

const WATERING_HISTORY_DAYS = 42;

const positiveId = type("string.integer.parse").to("number > 0");
const plantParamSchema = type({ id: positiveId });
const wateringParamSchema = type({ id: positiveId, wateringId: positiveId });

const plantIdValidator = () =>
  sValidator("param", plantParamSchema, (result, c) => {
    if (!result.success) return c.json({ error: "Invalid plant ID" }, 400);
    return undefined;
  });
const wateringIdValidator = () =>
  sValidator("param", wateringParamSchema, (result, c) => {
    if (!result.success) return c.json({ error: "Invalid ID" }, 400);
    return undefined;
  });

export const plantsRouter = new Hono()
  .post("/", sValidator("json", addPlantSchema), async (c) => {
    const { name, location } = c.req.valid("json");
    const id = await addPlant({ name, location });
    return c.json({ ok: true, id }, 201);
  })
  .post("/:id/water", plantIdValidator(), sValidator("json", wateringSchema), async (c) => {
    const { id: plantId } = c.req.valid("param");
    const { fertilized } = c.req.valid("json");
    const found = await waterPlant(plantId, fertilized);
    if (!found) return c.json({ error: "Plant not found" }, 404);
    return c.json({ ok: true }, 201);
  })
  .get("/:id/waterings", plantIdValidator(), async (c) => {
    const { id: plantId } = c.req.valid("param");
    const history = await getWateringHistory(plantId, WATERING_HISTORY_DAYS);
    return c.json({
      waterings: history.map((w) => ({
        id: w.id,
        wateringTime: w.wateringTime.toISOString(),
        fertilized: w.fertilized ?? false,
        repot: w.repot ?? false,
      })),
    });
  })
  .patch(
    "/:id/waterings/:wateringId",
    wateringIdValidator(),
    sValidator("json", editWateringSchema),
    async (c) => {
      const { id: plantId, wateringId } = c.req.valid("param");
      const { fertilized, repot } = c.req.valid("json");
      if (fertilized === undefined && repot === undefined) {
        return c.json({ error: "Nothing to update" }, 400);
      }
      const updated = await updateWatering(plantId, wateringId, { fertilized, repot });
      if (!updated) return c.json({ error: "Watering not found" }, 404);
      return c.json({ ok: true });
    },
  )
  .delete("/:id/waterings/:wateringId", wateringIdValidator(), async (c) => {
    const { id: plantId, wateringId } = c.req.valid("param");
    const deleted = await deleteWatering(plantId, wateringId);
    if (!deleted) return c.json({ error: "Watering not found" }, 404);
    return c.json({ ok: true });
  })
  .post("/:id/delay", plantIdValidator(), sValidator("json", delaySchema), async (c) => {
    const { id: plantId } = c.req.valid("param");
    const { numDays } = c.req.valid("json");
    const found = await delayPlant(plantId, numDays);
    if (!found) return c.json({ error: "Plant not found" }, 404);
    return c.json({ ok: true }, 201);
  })
  .post("/:id/classify", plantIdValidator(), sValidator("json", classifySchema), async (c) => {
    const { id: plantId } = c.req.valid("param");
    const { species } = c.req.valid("json");
    const result = await classifyPlant(plantId, species);
    if (result === "plant-not-found") return c.json({ error: "Plant not found" }, 404);
    if (result === "species-not-found") return c.json({ error: "Species not found" }, 422);
    return c.json({ ok: true });
  })
  .patch("/:id", plantIdValidator(), sValidator("json", editPlantSchema), async (c) => {
    const { id: plantId } = c.req.valid("param");

    const { name, location } = c.req.valid("json");
    if (name === undefined && location === undefined) {
      return c.json({ error: "Nothing to update" }, 400);
    }
    const updated = await updatePlant(plantId, { name, location });
    if (!updated) return c.json({ error: "Plant not found" }, 404);

    return c.json({ ok: true });
  })
  .delete("/:id", plantIdValidator(), async (c) => {
    const { id: plantId } = c.req.valid("param");
    const deleted = await deletePlant(plantId);
    if (!deleted) return c.json({ error: "Plant not found" }, 404);
    return c.json({ ok: true });
  });
