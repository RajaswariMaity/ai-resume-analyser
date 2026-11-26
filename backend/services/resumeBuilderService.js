const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const buildResume = async (resumeText, jobDescription) => {
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  });

  const prompt = `
You are a professional ATS resume writer.

Create an ATS-friendly resume tailored to the provided job description.

RULES:
1. Use only factual information present in the original resume.
2. Do not invent experience, projects, education, certifications or achievements.
3. Identify relevant skills mentioned in the job description.
4. Include relevant skills only if supported by the original resume.
5. If a skill is not demonstrated in the resume, list it separately under "Skills to Learn".
6. Use professional wording and strong action verbs.
7. Use a simple ATS-friendly format.
8. Avoid tables, emojis, columns and graphics.
9. Return the resume in plain text with clear headings.
10. Tailor the professional summary and skills to the target role.

ORIGINAL RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return:
- The complete tailored resume.
- Skills to learn separately after the resume.
`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      const isTemporary =
        error.status === 503 || error.status === 429;

      if (!isTemporary || attempt === 3) {
        throw error;
      }

      console.log(`Gemini retry ${attempt}/3...`);

      await sleep(attempt * 2000);
    }
  }
};

module.exports = { buildResume };