const MODELS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
];

const analyzeWithGemini = async (resumeText) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing");
  }

  const prompt = `
You are a professional resume reviewer and career advisor.

Analyze the following resume.

Return ONLY valid JSON with exactly this structure:

{
  "atsScore": 0,
  "overallFeedback": "",
  "strengths": [],
  "weaknesses": [],
  "missingKeywords": [],
  "technicalSkills": [],
  "softSkills": [],
  "improvements": [],
  "summaryFeedback": ""
}

Rules:
- atsScore must be an integer between 0 and 100.
- Do not invent candidate facts.
- Evaluate clarity, structure, skills, achievements and readability.
- MissingKeywords should contain relevant absent or weak skills.
- Improvements must be actionable.
- Keep feedback realistic and constructive.
- Return valid JSON only, without Markdown.

RESUME:
${resumeText}
`;

  for (const MODEL of MODELS) {
    try {
      const url =
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const error = new Error(
          data?.error?.message || "Gemini API request failed"
        );

        error.status = response.status;
        throw error;
      }

      const generatedText =
        data?.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || "")
          .join("");

      if (!generatedText) {
        throw new Error("Gemini returned an empty response");
      }

      return JSON.parse(generatedText);

    } catch (error) {
      console.error(`${MODEL} failed:`, error.message);

      // Try another model only for temporary or model-related failures
      if (
        error.status === 503 ||
        error.status === 429 ||
        error.status === 404
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new Error("All Gemini models are currently unavailable");
};

module.exports = analyzeWithGemini;