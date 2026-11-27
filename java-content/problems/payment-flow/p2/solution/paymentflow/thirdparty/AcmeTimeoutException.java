package paymentflow.thirdparty;

/** AcmePay's library gave up waiting for an answer; the call may or may not have reached AcmePay. Leave this file as it is. */
public final class AcmeTimeoutException extends RuntimeException {
    public AcmeTimeoutException() {
        super("AcmePay did not answer in time");
    }
}
