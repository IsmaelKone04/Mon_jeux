import raw from "./questions.json";
import type { QuestionsData } from "@/types/questions";

export const questionsData = raw as unknown as QuestionsData;
