import { sValidator } from "@hono/standard-validator";
import { type } from "arktype";
import { Hono } from "hono";
import { addChore, completeChore, deleteChore, logIrrigation, undoChoreCompletion } from "../data/garden.ts";

const month = "1 <= number.integer <= 12";
const addChoreSchema = type({
  title: "string.trim |> string > 0",
  startMonth: month,
  endMonth: month,
  "plantId?": "number.integer > 0 | null",
});

const positiveId = type("string.integer.parse").to("number > 0");
const choreParamSchema = type({ id: positiveId });

const choreIdValidator = () =>
  sValidator("param", choreParamSchema, (result, c) => {
    if (!result.success) return c.json({ error: "Invalid chore ID" }, 400);
    return undefined;
  });

export const gardenRouter = new Hono()
  .post("/irrigate", async (c) => {
    await logIrrigation();
    return c.json({ ok: true }, 201);
  })
  .post("/chores", sValidator("json", addChoreSchema), async (c) => {
    const id = await addChore(c.req.valid("json"));
    if (id === null) return c.json({ error: "Plant not found" }, 404);
    return c.json({ ok: true, id }, 201);
  })
  .delete("/chores/:id", choreIdValidator(), async (c) => {
    const deleted = await deleteChore(c.req.valid("param").id);
    if (!deleted) return c.json({ error: "Chore not found" }, 404);
    return c.json({ ok: true });
  })
  .post("/chores/:id/complete", choreIdValidator(), async (c) => {
    const found = await completeChore(c.req.valid("param").id);
    if (!found) return c.json({ error: "Chore not found" }, 404);
    return c.json({ ok: true }, 201);
  })
  .delete("/chores/:id/complete", choreIdValidator(), async (c) => {
    const undone = await undoChoreCompletion(c.req.valid("param").id);
    if (!undone) return c.json({ error: "Chore not completed" }, 404);
    return c.json({ ok: true });
  });
