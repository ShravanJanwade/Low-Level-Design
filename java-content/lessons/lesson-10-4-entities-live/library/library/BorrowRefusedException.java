package library;

/** Thrown when a borrow breaks a rule: no free copy, or the member already has the most loans allowed. */
public final class BorrowRefusedException extends RuntimeException {
    public BorrowRefusedException(String reason) {
        super(reason);
    }
}
