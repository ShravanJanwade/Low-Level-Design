package qasite.model;

/** A vote on a question or an answer: up adds one to its score, down takes one away. */
public enum VoteType {
    UP(1),
    DOWN(-1);

    private final int value;

    VoteType(int value) {
        this.value = value;
    }

    /** What this vote adds to a post's score. */
    public int value() {
        return value;
    }
}
