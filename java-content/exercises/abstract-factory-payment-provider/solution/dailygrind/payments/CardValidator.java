package dailygrind.payments;

/** A card number is exactly 16 digits. */
public final class CardValidator implements PaymentValidator {
    @Override
    public boolean isValid(String accountId) {
        return accountId != null && accountId.matches("\\d{16}");
    }
}
