package dailygrind.transfers;

/** Thrown when a transfer is not allowed: not enough credit, or the fraud check said no. */
public class TransferRefusedException extends RuntimeException {
    public TransferRefusedException(String message) {
        super(message);
    }
}
