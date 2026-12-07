import axios, { isAxiosError } from "axios";
import type {
  AnswerMap,
  Attempt,
  AttemptStart,
  AttemptSummary,
  GradeResult,
  LatestAttempt,
  Quiz,
} from "../../../store/quizzesStore";

// Every quiz request needs the session cookie: the server checks who you
// are (faculty vs student) and that you're in the course.
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data as Quiz[];
};

// Fields left out get the server's defaults ("New Quiz", Graded Quiz, ...).
export const createQuizForCourse = async (
  courseId: string,
  quiz: Partial<Quiz> = {},
) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data as Quiz;
};

export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data as Quiz;
};

// Partial update: only the fields you pass are changed.
export const updateQuiz = async (quizId: string, updates: Partial<Quiz>) => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quizId}`, updates);
  return data as Quiz;
};

export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};

// The server wants [{ question, answer }]; the UI keeps a map while taking.
export const toAnswerList = (answers: AnswerMap) =>
  Object.entries(answers).map(([question, answer]) => ({ question, answer }));

// Faculty preview: graded by the server, nothing is saved.
export const previewQuiz = async (quizId: string, answers: AnswerMap) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/preview`, {
    answers: toAnswerList(answers),
  });
  return data as GradeResult;
};

// --- Student attempts

// Begin an attempt: checks the access code and starts the clock. Calling
// it again for the same attempt (page refresh) keeps the original start.
export const startAttempt = async (quizId: string, accessCode?: string) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts/start`, {
    accessCode,
  });
  return data as AttemptStart;
};

// Grades and stores a new attempt for the signed-in student.
export const submitAttempt = async (quizId: string, answers: AnswerMap) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    answers: toAnswerList(answers),
  });
  return data as Attempt;
};

export const findLatestAttempt = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
  return data as LatestAttempt;
};

// { quizId: summary of my latest attempt } for every quiz in the course
export const findLatestAttemptsForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/attempts/latest`);
  return data as Record<string, AttemptSummary>;
};

// The server explains refusals ("You have no attempts left...") in
// { message }; show that instead of a generic error when it's there.
export const errorMessage = (error: unknown, fallback = "Something went wrong.") =>
  (isAxiosError(error) && (error.response?.data as { message?: string })?.message) || fallback;
