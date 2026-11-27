package qasite.exception;

/** Thrown when a user casts the same vote on a post a second time. */
public final class AlreadyVotedException extends RuntimeException {
    public AlreadyVotedException(String userId, String postId) {
        super(userId + " has already cast that vote on " + postId);
    }
}
