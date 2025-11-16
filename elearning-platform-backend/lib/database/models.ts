export type ExerciseType = "addition" | "multiplication" | "derivative";

export interface ExerciseItem {
    userId: string;          // partition key
    exerciseId: string;      // sort key (e.g. UUID)
    type: ExerciseType;      // kind of exercise
    content: string;         // e.g. "3 + 5 = ?"
    createdAt: string;       // ISO timestamp
    // difficulty?: string;
    // solution?: string;
    isSolved: boolean;
}