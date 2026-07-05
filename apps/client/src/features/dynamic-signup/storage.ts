import { defaultFormSchema } from '../../data/form-schema';
import { FormField, StoredSubmission } from './types';

const schemaKey = 'assignment.formSchema';
const submissionKey = 'assignment.signupSubmissions';

export function readSchema(): FormField[] {
  return readJson<FormField[]>(schemaKey, defaultFormSchema);
}

export function saveSchema(schema: FormField[]) {
  localStorage.setItem(schemaKey, JSON.stringify(schema));
}

export function readSubmissions(): StoredSubmission[] {
  return readJson<StoredSubmission[]>(submissionKey, []);
}

export function saveSubmissions(submissions: StoredSubmission[]) {
  localStorage.setItem(submissionKey, JSON.stringify(submissions));
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue ? (JSON.parse(storedValue) as T) : fallback;
  } catch {
    return fallback;
  }
}
