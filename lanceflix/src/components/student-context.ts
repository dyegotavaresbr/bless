import { createContext } from "react";
import type { StudentState } from "./student-provider";

// Keep context identity outside the refreshed provider component module.
export const StudentContext = createContext<StudentState | null>(null);