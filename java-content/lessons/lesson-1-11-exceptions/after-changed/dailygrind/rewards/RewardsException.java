package dailygrind.rewards;

/** Base type for every loyalty rule a customer can break. Its message is written for the customer. */
public class RewardsException extends RuntimeException {
    public RewardsException(String message) {
        super(message);
    }
}
