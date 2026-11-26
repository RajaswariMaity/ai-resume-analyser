const MODEL = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite")
  .trim()
  .replace(/^models\//, "");

const analyzeJobMatch = async (resumeText, jobDescription) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing");
  }

  const prompt = `
You are an expert ATS resume reviewer and career advisor.

Compare the candidate's resume against the provided job description.

Return ONLY valid JSON in this exact structure:

{
  "matchScore": 0,
  "matchSummary": "",
  "matchedKeywords": [],
  "missingKeywords": [],
  "matchedSkills": [],
  "missingSkills": [],
  "strengths": [],
  "skillGaps": [],
  "suggestions": [],
  "tailoringTips": []
}

Rules:
- matchScore must be an integer between 0 and 100.
- Never invent candidate experience or skills.
- Evaluate relevant skills, qualifications, projects and experience.
- Missing keywords must be relevant to the job description.
- Matched keywords should be supported by the resume.
- Suggestions must be actionable and honest.
- Explain that the score is an AI estimate, not an actual ATS score.
- Return valid JSON only without Markdown.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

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
    console.error("Gemini job match error:", data);
    throw new Error(data?.error?.message || "Gemini job matching failed");
  }

  const generatedText = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("");

  if (!generatedText) {
    throw new Error("Gemini returned an empty job match response");
  }

  try {
    return JSON.parse(generatedText);
  } catch (error) {
    console.error("Job match JSON parsing error:", generatedText);
    throw new Error("AI returned invalid job matching data");
  }
};

module.exports = analyzeJobMatch;