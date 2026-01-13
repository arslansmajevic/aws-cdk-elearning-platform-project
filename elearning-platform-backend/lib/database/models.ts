export type ExerciseType = "addition" | "multiplication" | "derivative";

export interface ExerciseItem {
    userId: string;          // partition key
    exerciseId: string;      // sort key (e.g. UUID)
    createdDate: Date;
    type: ExerciseType;      // kind of exercise
    content: string;         // e.g. "3 + 5 = ?"
    solution: string;
    isSolved: boolean;
}

// example queries
// select all exercises for user
// select all addition exercises for user
// select all multiplication exercises for user
// select all derivative exercises for user
// select only solved exercises for user
// select only unsolved exercises for user