import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { questions, sections } from "@/lib/questions";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { answers } = await req.json();

  const sectionScores = sections.map((section, sIdx) => {
    const sectionQs = questions.filter((q) => q.sectionIndex === sIdx);
    let correct = 0;
    const wrongQuestions: { text: string; userAnswer: string; correctAnswer: string }[] = [];

    sectionQs.forEach((q) => {
      const userAnswer = answers[q.id];
      let isCorrect = false;
      if (q.type === "tf") {
        isCorrect = userAnswer === q.healthyAnswer;
      } else {
        isCorrect = userAnswer === q.correctIndex;
      }
      if (isCorrect) {
        correct++;
      } else {
        let userAnswerText = "";
        let correctAnswerText = "";
        if (q.type === "tf") {
          userAnswerText = userAnswer === true ? "True" : userAnswer === false ? "False" : "Not answered";
          correctAnswerText = q.healthyAnswer ? "True" : "False";
        } else {
          userAnswerText = q.options?.[userAnswer] ?? "Not answered";
          correctAnswerText = q.options?.[q.correctIndex!] ?? "";
        }
        wrongQuestions.push({ text: q.text, userAnswer: userAnswerText, correctAnswer: correctAnswerText });
      }
    });

    return {
      section,
      total: sectionQs.length,
      correct,
      percentage: Math.round((correct / sectionQs.length) * 100),
      wrongQuestions,
    };
  });

  const totalCorrect = sectionScores.reduce((sum, s) => sum + s.correct, 0);
  const totalPercentage = Math.round((totalCorrect / questions.length) * 100);

  const prompt = `You are a warm, wise, and deeply compassionate relationship coach and spiritual mentor. Your counsel is grounded in the timeless wisdom found in two books by Ellen G. White: "The Adventist Home" and "Letters to Young Lovers." These books emphasise that a truly godly relationship begins not with finding the right person, but with becoming the right person through a deep, living walk with Christ. They teach that character, self-control, spiritual depth, genuine love, respectful communication, and daily Christlike kindness are the foundations of any healthy, lasting relationship.

You have just reviewed someone's self-assessment results across 6 key areas of their life. Your task is to give them a personal, honest, encouraging, and actionable report — fully grounded in the principles of these two books.

Here are their results:

OVERALL SCORE: ${totalCorrect}/150 (${totalPercentage}%)

SECTION BREAKDOWN:
${sectionScores.map(s => `
${s.section}: ${s.correct}/${s.total} (${s.percentage}%)
Areas they need to grow in:
${s.wrongQuestions.length === 0
  ? "None — they answered all questions in the healthy direction."
  : s.wrongQuestions.map(w => `- Question: "${w.text}"\n  Their answer: "${w.userAnswer}"\n  Healthier perspective: "${w.correctAnswer}"`).join("\n")}
`).join("\n")}

Write their personal report using this exact structure. Use plain text with clear section headers. Do not use markdown symbols like ** or ##. Write as if speaking directly and warmly to this individual person.

OVERALL REFLECTION
2-3 sentences summarising their overall standing honestly and encouragingly. Reference their score range plainly.

YOUR STRONGEST AREAS
Identify the 2-3 sections they scored highest in. Affirm what this reveals about their character using the principles of The Adventist Home and Letters to Young Lovers. Be specific and genuine.

YOUR GROWTH AREAS
For each section where they scored below 75%, write a focused paragraph that:
1. Names the section honestly
2. Points out specifically what their answers reveal about where they currently are
3. Gives 2-3 concrete, practical, spiritually-grounded action steps drawn directly from the teachings of Ellen G. White in The Adventist Home and Letters to Young Lovers
Be direct but compassionate, like a mentor who believes in them.

A WORD FOR YOUR JOURNEY
A short personal closing paragraph of 4-5 sentences. Draw from Ellen White's core message that the best preparation for a godly relationship is becoming the right person through Christ, not merely finding the right person. Send them off with hope, clarity, and a gentle call to action.

Keep the total report between 600-900 words. Write warmly, directly, and without being preachy. Speak to them as a real person on a real journey toward love and wholeness.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1500,
    messages: [{ role: "user", content: prompt }],
  });

  const reportText = message.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { type: "text"; text: string }).text)
    .join("\n");

  return NextResponse.json({ report: reportText, sectionScores, totalCorrect, totalPercentage });
}
