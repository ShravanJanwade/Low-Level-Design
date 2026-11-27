package atm.bank;

/** The withdrawal would take the account past what it may withdraw today. Leave this file as it is. */
public final class DailyLimitExceededException extends RuntimeException {
    public DailyLimitExceededException(String message) {
        super(message);
    }
}
