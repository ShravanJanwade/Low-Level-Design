package paymentflow.exception;

/** Thrown when a provider does not answer in time: the money may or may not have moved. */
public final class GatewayTimeoutException extends RuntimeException {
    public GatewayTimeoutException(String provider, Throwable cause) {
        super(provider + " did not answer in time", cause);
    }
}
