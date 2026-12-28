import { CATEGORIES, VIEWS, type Box, type DetectedItem } from "@/closet/types";

// Which vision model finds the garments. Set AI_PROVIDER in .env.local:
//   "openai" (default): OPENAI_API_KEY + OPENAI_MODEL (GPT-6 Luna, low cost)
//   "gemini":           GEMINI_API_KEY + GEMINI_MODEL (needs prepaid credit)
const PROVIDER = process.env.AI_PROVIDER ?? "openai";
const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-6-luna";
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

const PROMPT = `Look at this outfit photo. List every separate clothing item and accessory a person is wearing or carrying. Ignore the person's face, the background and other people.

For each item return:
- name: short product name, for example "Leather jacket" or "Wide-leg jeans".
- category: one of ${CATEGORIES.join(", ")}.
- color: the main color in one or two words.
- view: "front" if the item is shown from the front, "side" if it is shown from the side.
- productId: always null.
- box_2d: [ymin, xmin, ymax, xmax] as integers from 0 to 1000, relative to the full image, tightly enclosing the COMPLETE item (for example the whole jacket, both shoes separately).`;

// OpenAI strict mode: every property is required, and nullable means ["string", "null"].
const openAISchema = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          category: { type: "string", enum: [...CATEGORIES] },
          color: { type: "string" },
          view: { type: "string", enum: [...VIEWS] },
          productId: { type: ["string", "null"] },
          box_2d: { type: "array", items: { type: "integer" } },
        },
        required: ["name", "category", "color", "view", "productId", "box_2d"],
        additionalProperties: false,
      },
    },
  },
  required: ["items"],
  additionalProperties: false,
};

const geminiSchema = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      name: { type: "STRING" },
      category: { type: "STRING", enum: [...CATEGORIES] },
      color: { type: "STRING" },
      view: { type: "STRING", enum: [...VIEWS] },
      productId: { type: "STRING", nullable: true },
      box_2d: {
        type: "ARRAY",
        items: { type: "INTEGER" },
        minItems: 4,
        maxItems: 4,
      },
    },
    required: ["name", "category", "color", "view", "box_2d"],
  },
};

export class DetectionError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

function isBox(value: unknown): value is Box {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every((n) => Number.isInteger(n) && n >= 0 && n <= 1000)
  );
}

// Drops anything malformed so one bad entry does not fail the whole photo.
export function validateItems(raw: unknown): DetectedItem[] {
  if (!Array.isArray(raw)) return [];
  const items: DetectedItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const box = item.box_2d;
    if (!isBox(box)) continue;
    const [ymin, xmin, ymax, xmax] = box;
    if (ymax <= ymin || xmax <= xmin) continue;
    if (typeof item.name !== "string" || !item.name.trim()) continue;
    if (!(CATEGORIES as readonly string[]).includes(item.category as string))
      continue;
    if (!(VIEWS as readonly string[]).includes(item.view as string)) continue;
    items.push({
      name: item.name.trim().slice(0, 80),
      category: item.category as DetectedItem["category"],
      color: typeof item.color === "string" ? item.color.slice(0, 40) : "",
      view: item.view as DetectedItem["view"],
      productId: null,
      box: [ymin, xmin, ymax, xmax],
    });
  }
  return items;
}

export async function detectItems(
  imageBase64: string,
  mimeType: string,
): Promise<DetectedItem[]> {
  if (PROVIDER === "gemini") {
    return detectWithGemini(imageBase64, mimeType);
  }
  return detectWithOpenAI(imageBase64, mimeType);
}

async function detectWithOpenAI(
  imageBase64: string,
  mimeType: string,
): Promise<DetectedItem[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new DetectionError("OPENAI_API_KEY is not set.");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "closet_items",
          strict: true,
          schema: openAISchema,
        },
      },
    }),
  });

  if (!res.ok) {
    throw new DetectionError(
      `OpenAI request failed (${res.status}).`,
      res.status,
    );
  }

  const body = (await res.json().catch(() => null)) as {
    choices?: { message?: { content?: string; refusal?: string } }[];
  } | null;
  const message = body?.choices?.[0]?.message;
  if (message?.refusal)
    throw new DetectionError("The model refused this photo.");
  if (!message?.content) throw new DetectionError("OpenAI returned no items.");

  try {
    const parsed = JSON.parse(message.content) as { items?: unknown };
    return validateItems(parsed.items);
  } catch {
    throw new DetectionError("OpenAI returned an unreadable response.");
  }
}

async function detectWithGemini(
  imageBase64: string,
  mimeType: string,
): Promise<DetectedItem[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new DetectionError("GEMINI_API_KEY is not set.");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
              { text: PROMPT },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: geminiSchema,
          temperature: 0.2,
        },
      }),
    },
  );

  if (!res.ok) {
    throw new DetectionError(
      `Gemini request failed (${res.status}).`,
      res.status,
    );
  }

  const body = (await res.json().catch(() => null)) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  } | null;
  const text = body?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new DetectionError("Gemini returned no items.");

  try {
    return validateItems(JSON.parse(text));
  } catch {
    throw new DetectionError("Gemini returned an unreadable response.");
  }
}
