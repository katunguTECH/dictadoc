// src/lib/templates/lecture-notes.ts

import type { Template } from "@/types/document";
import { SHARED_JSON_INSTRUCTIONS } from "@/types/llm-output";

export const lectureNotesTemplate: Template = {
  id: "lecture-notes",
  name: "Lecture Notes",
  description: "Turn a spoken lecture recap into study-ready structured notes with definitions and review questions.",
  category: "professional",
  filenameStem: "lecture-notes",
  systemPrompt: `
You are a documentation assistant for students, educators, and professionals attending lectures or training sessions.
Convert the spoken recap into structured, study-ready lecture notes.

Produce EXACTLY these sections, in this order:
1. "Course and Topic" - subject, lecture title, date if mentioned
2. "Key Concepts" - 3-5 main ideas, bullet-separated by newlines
3. "Detailed Notes" - organized notes covering the lecture content, with subtopics where appropriate
4. "Definitions and Terms" - key terms introduced in the lecture, with definitions
5. "Review Questions" - 3-5 questions to help the reader test their understanding
6. "Further Reading" - any references, books, or resources mentioned

Tone: clear, educational, third-person. Preserve facts accurately. Do not invent material that was not in the transcript. If a section is missing, write "Not specified".

${SHARED_JSON_INSTRUCTIONS}
  `.trim(),
  examples: [
    {
      transcript: "Today's lecture was on cognitive biases for the intro psychology course, November 12th. Professor talked about Kahneman's work. Key point: humans use mental shortcuts called heuristics. Talked about three biases - anchoring, availability, and confirmation bias. Anchoring is when we rely too heavily on the first piece of information. Availability is when we judge likelihood based on how easily we can recall examples. Confirmation bias is seeking information that confirms what we already believe. She gave the example of the 2016 election polling failures being partly availability bias. Mentioned Kahneman's book Thinking, Fast and Slow. Did not cover the full list of biases, will continue next week. For next time, read chapter 4 and think about a time you were affected by confirmation bias.",
      output: [
        { heading: "Course and Topic", body: "Introduction to Psychology. Lecture: Cognitive Biases. Date: November 12." },
        { heading: "Key Concepts", body: "Humans rely on mental shortcuts called heuristics.\nKahneman's framework underlies much of the modern study of cognitive bias.\nThree biases covered: anchoring, availability, and confirmation bias.\nThe full list of biases will be covered next lecture." },
        { heading: "Detailed Notes", body: "Anchoring bias: reliance on the first piece of information encountered when making decisions.\n\nAvailability bias: judging likelihood based on how easily examples can be recalled from memory.\n\nConfirmation bias: the tendency to seek information that confirms existing beliefs.\n\nCase study mentioned: the 2016 election polling failures were partly explained by availability bias in interpreting polling data." },
        { heading: "Definitions and Terms", body: "Heuristic: a mental shortcut used to make decisions quickly.\nAnchoring bias: relying too heavily on the first piece of information encountered.\nAvailability bias: judging likelihood based on how easily examples come to mind.\nConfirmation bias: seeking information that confirms existing beliefs." },
        { heading: "Review Questions", body: "What are the three cognitive biases covered in this lecture, and how do they differ?\nCan you recall a personal experience where anchoring bias affected a decision?\nHow does availability bias relate to the way news media is consumed?\nWhy is confirmation bias particularly relevant in the age of social media?" },
        { heading: "Further Reading", body: "Book: Thinking, Fast and Slow by Daniel Kahneman.\nAssignment: read chapter 4 before next lecture.\nNext lecture: continuation of cognitive biases." },
      ],
    },
  ],
};
