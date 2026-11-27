package dailygrind.payments;

/** A wallet id is the letter W followed by eight digits. */
public final class WalletValidator implements PaymentValidator {
    @Override
    public boolean isValid(String accountId) {
        return accountId != null && accountId.matches("W\\d{8}");
    }
}
