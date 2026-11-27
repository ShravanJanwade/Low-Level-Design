package splitwise.exception;

/** Thrown when an expense or a lookup names someone who is not in the group. */
public final class NotAMemberException extends RuntimeException {
    public NotAMemberException(String member) {
        super(member + " is not a member of this group");
    }
}
