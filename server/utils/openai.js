/**
 * OpenAI helper for Smart Sitter.
 *
 * Mirrors the approach in the reference chatbot (simple-open-ai-chatbot):
 * a single client created from OPENAI_API_KEY, using the gpt-4o-mini model
 * with a system prompt. Here we use the Chat Completions API directly (Node SDK)
 * and ask for JSON so the results are easy to store and render.
 */
const OpenAI = require("openai");

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

let client = null;
const getClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "Missing OPENAI_API_KEY. Add it to server/.env (see sample.env)."
    );
  }
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
};

// Pull the first JSON object out of a model response, tolerating stray prose.
const parseJSON = (content) => {
  try {
    return JSON.parse(content);
  } catch (err) {
    const match = content && content.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("AI returned a response that could not be parsed as JSON");
  }
};

/**
 * Feature 1 — AI Analysis.
 * Analyzes a pet photo + breed + owner-supplied needs and returns a structured
 * profile (characteristics, energy level, care requirements, grooming, diet,
 * and the sitter traits that would suit this pet best).
 */
const analyzePet = async ({ photoUrl, breed, name, needs }) => {
  const openai = getClient();

  const systemPrompt =
    "You are an expert veterinary and animal-behavior assistant for a pet-sitting " +
    "platform. Given a pet photo and profile, infer the breed characteristics, " +
    "energy level, and concrete care requirements. Be practical and concise. " +
    "Respond ONLY with a JSON object using this exact shape: " +
    '{"breed": string, "characteristics": string[], "energyLevel": "low"|"moderate"|"high", ' +
    '"careRequirements": string[], "grooming": string, "diet": string, ' +
    '"recommendedSitterTraits": string[], "summary": string}.';

  const userContent = [
    {
      type: "text",
      text:
        `Pet name: ${name || "Unknown"}\n` +
        `Stated breed: ${breed || "Unknown"}\n` +
        `Owner notes (behavioral/care needs): ${needs || "None provided"}\n\n` +
        "Analyze the photo and profile and fill in the JSON.",
    },
  ];
  if (photoUrl) {
    userContent.push({ type: "image_url", image_url: { url: photoUrl } });
  }

  const completion = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ],
  });

  return parseJSON(completion.choices[0].message.content);
};

/**
 * Feature 1 — Intelligent Matching.
 * Scores available sitters against a pet's analyzed requirements and returns a
 * ranked list of recommendations with a reason for each.
 */
const matchSitters = async ({ pet, analysis, sitters }) => {
  const openai = getClient();

  const systemPrompt =
    "You are a matchmaking engine for a pet-sitting platform. Given a pet's " +
    "analyzed care profile and a list of available sitters, rank the sitters by " +
    "how well they fit this specific pet. Consider energy level, care requirements, " +
    "location, the sitter's description, and stated availability. " +
    "Respond ONLY with a JSON object of this shape: " +
    '{"matches": [{"sitterId": string, "score": number (0-100), "reason": string}]}. ' +
    "Sort matches from best to worst and include every sitter you were given.";

  const payload = {
    pet: {
      name: pet.name,
      breed: pet.breed,
      needs: pet.needs,
      location: pet.location,
      analysis,
    },
    sitters: sitters.map((s) => ({
      sitterId: String(s._id),
      name: [s.firstName, s.lastName].filter(Boolean).join(" ") || s.username,
      location: s.location,
      description: s.description,
      available: s.available,
      availabilityHour: s.availabilityHour,
    })),
  };

  const completion = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: JSON.stringify(payload) },
    ],
  });

  return parseJSON(completion.choices[0].message.content);
};

/**
 * Feature 2 — AI Progress Generator.
 * Turns a sitter's raw notes (and optional photos) into a warm, easy-to-read
 * daily update for the owner: mood, activities, and overall well-being.
 */
const generateCheckInSummary = async ({ pet, notes, photoUrls = [] }) => {
  const openai = getClient();

  const systemPrompt =
    "You are writing a daily pet-sitting update for a worried owner. Using the " +
    "sitter's notes and any photos, produce a warm, reassuring, easy-to-read report. " +
    "Respond ONLY with a JSON object of this shape: " +
    '{"mood": string, "activities": string[], "wellbeing": string, "summary": string}. ' +
    "Keep the summary to 2-4 friendly sentences.";

  const userContent = [
    {
      type: "text",
      text:
        `Pet: ${pet?.name || "the pet"}${pet?.breed ? ` (${pet.breed})` : ""}\n` +
        `Sitter notes: ${notes || "No notes provided"}\n\n` +
        "Write the update.",
    },
  ];
  photoUrls.slice(0, 4).forEach((url) => {
    if (url) userContent.push({ type: "image_url", image_url: { url } });
  });

  const completion = await openai.chat.completions.create({
    model: MODEL,
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ],
  });

  return parseJSON(completion.choices[0].message.content);
};

module.exports = {
  analyzePet,
  matchSitters,
  generateCheckInSummary,
};
