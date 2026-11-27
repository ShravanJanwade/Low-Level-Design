package qasite.model;

/** Something that happens to a post and earns or costs its author reputation. */
public enum ReputationEvent {
    QUESTION_UPVOTED,
    QUESTION_DOWNVOTED,
    ANSWER_UPVOTED,
    ANSWER_DOWNVOTED,
    ANSWER_ACCEPTED
}
