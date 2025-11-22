"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("❌ GEMINI_API_KEY is missing from environment variables!");
}

const MODEL_NAME = "gemini-2.0-flash";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Base model loader
function getModel() {
  return genAI.getGenerativeModel({ model: MODEL_NAME });
}

// Generic AI Response Handler
async function generateResponse(prompt) {
  try {
    const model = getModel();
    const result = await model.generateContent(prompt);

    if (!result?.response) {
      throw new Error("❌ No response received from Gemini");
    }

    const output = result.response.text().trim();

    if (!output || output.length < 50) {
      throw new Error("⚠ AI returned insufficient response");
    }

    return { success: true, content: output };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return {
      success: false,
      error: error.message || "Unknown AI error occurred",
    };
  }
}

/* -----------------------------------------
 ✨ 1️⃣ BLOG CONTENT GENERATION
------------------------------------------ */
export async function generateBlogContent(title, category = "", tags = []) {
  if (!title?.trim()) {
    return { success: false, error: "Title is required" };
  }

  const prompt = `
You are an expert blog writer. Create a high-quality blog post based on:

Title: "${title}"
${category ? `Category: ${category}` : ""}
${tags.length > 0 ? `Tags: ${tags.join(", ")}` : ""}

🔥 Content Requirements:
- 900–1300 words
- Strong introduction (No heading for introduction)
- Use proper HTML:
  - <h2> for main sections (4-6 sections)
  - <h3> for subsections
  - <p>, <ul>, <li>, and <b> where relevant
- Engaging, original, conversational tone
- Provide examples, steps, and real value
- Do NOT repeat the title in the body text
- Smooth transitions

Begin the content immediately — no meta commentary.
`;

  return await generateResponse(prompt);
}

/* -----------------------------------------
 ✨ 2️⃣ CONTENT IMPROVEMENT (Expand / Simplify / Enhance)
------------------------------------------ */
export async function improveContent(content, type = "enhance") {
  if (!content?.trim()) {
    return { success: false, error: "Content is required" };
  }

  const baseGuidelines = `
⚠️ Important Formatting Rules:
- Keep existing HTML tags EXACTLY as they are
- Do NOT remove or rename <h2> or <h3> structure
- Preserve subheadings and key meaning
`;

  let prompt;

  switch (type) {
    case "expand":
      prompt = `
Expand the following content significantly (add details, tips, explanations):

${baseGuidelines}

CONTENT TO EXPAND:
${content}

🔥 Expansion goals:
- Add 30–50% more text
- Provide examples and deeper insights
- Keep original tone
`;
      break;

    case "simplify":
      prompt = `
Rewrite the content using simpler wording while keeping meaning same:

${baseGuidelines}

CONTENT TO SIMPLIFY:
${content}

🔥 Simplification goals:
- Use clear short sentences
- Improve readability for beginners
- Keep length about the same
`;
      break;

    default:
      prompt = `
Enhance the following content to make it more engaging:

${baseGuidelines}

CONTENT TO ENHANCE:
${content}

🔥 Enhancement goals:
- Improve flow + transitions
- Make tone more engaging
- Add helpful mini improvements without changing length
`;
      break;
  }

  return await generateResponse(prompt);
}
