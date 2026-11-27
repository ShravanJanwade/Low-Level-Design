package librarymanagement.exception;

/** Thrown when a member id belongs to nobody. */
public final class MemberNotFoundException extends RuntimeException {
    public MemberNotFoundException(String memberId) {
        super("No member with id " + memberId);
    }
}
