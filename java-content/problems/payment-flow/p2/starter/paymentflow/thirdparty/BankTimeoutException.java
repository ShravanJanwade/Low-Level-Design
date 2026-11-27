package paymentflow.thirdparty;

/** Example Bank's library gave up waiting for an answer; the call may or may not have reached the bank. Leave this file as it is. */
public final class BankTimeoutException extends RuntimeException {
    public BankTimeoutException() {
        super("Example Bank did not answer in time");
    }
}
