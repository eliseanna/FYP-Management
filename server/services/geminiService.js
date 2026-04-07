const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const clampScore = (value) => {
  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(numericValue)));
};

const buildFallbackMatches = (proposal, supervisors) => {
  const proposalTokens = new Set(
    [proposal.title, proposal.abstract, ...(proposal.keywords || [])]
      .join(" ")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );

  return supervisors
    .map((supervisor) => {
      const expertiseTokens = [
        supervisor.name,
        ...(supervisor.expertiseKeywords || []),
      ]
        .join(" ")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);

      const overlapCount = expertiseTokens.filter((token) =>
        proposalTokens.has(token),
      ).length;
      const score = clampScore(Math.min(100, overlapCount * 20));

      return {
        supervisorId: supervisor._id,
        matchScore: score,
        reason:
          overlapCount > 0
            ? "Keyword overlap fallback match"
            : "Fallback ranked by generic similarity",
      };
    })
    .sort((left, right) => right.matchScore - left.matchScore);
};

const sanitizeMatches = (matches) => {
  if (!Array.isArray(matches)) {
    return [];
  }

  return matches
    .map((match) => ({
      supervisorId: match.supervisorId,
      matchScore: clampScore(match.matchScore),
      reason:
        typeof match.reason === "string" && match.reason.trim()
          ? match.reason.trim()
          : "No reason provided",
    }))
    .filter((match) => match.supervisorId);
};

const matchProposalsWithSupervisors = async (proposal, supervisors) => {
  if (!proposal || !Array.isArray(supervisors) || supervisors.length === 0) {
    return [];
  }

  if (!process.env.GEMINI_API_KEY) {
    return buildFallbackMatches(proposal, supervisors);
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    You are an intelligent university FYP matching assistant. 
    Analyze the following project proposal and a list of supervisors.
    Return a JSON ranked list of supervisors based on their expertise match with the proposal.
    
    Proposal Title: ${proposal.title}
    Proposal Abstract: ${proposal.abstract}
    Proposal Keywords: ${proposal.keywords.join(", ")}
    
    Supervisors:
    ${supervisors.map((s) => `- ID: ${s._id}, Name: ${s.name}, Expertise: ${s.expertiseKeywords.join(", ")}`).join("\n")}
    
    Output Format (JSON only):
    [
      {
        "supervisorId": "...",
        "matchScore": 0-100,
        "reason": "..."
      }
    ]
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean JSON response (remove markdown code blocks if present)
    const cleanedText = text.replace(/```json|```/g, "").trim();
    return sanitizeMatches(JSON.parse(cleanedText));
  } catch (error) {
    console.error("Gemini Service Error:", error);
    return buildFallbackMatches(proposal, supervisors);
  }
};

module.exports = { matchProposalsWithSupervisors };
