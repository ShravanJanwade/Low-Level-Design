package dailygrind.checkout;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Charges Daily Grind gift cards; a card without enough balance is declined. */
public final class PaymentGateway {
    private final Map<String, Long> balances = new HashMap<>();
    private int nextPayment = 1;

    public void addCard(String card, long balanceCents) {
        Objects.requireNonNull(card, "card");
        if (balanceCents < 0) {
            throw new IllegalArgumentException("balance must not be negative");
        }
        balances.put(card, balanceCents);
    }

    public long balanceCents(String card) {
        return balances.getOrDefault(card, 0L);
    }

    public String charge(String card, long cents) {
        long balance = balanceCents(card);
        if (cents > balance) {
            throw new PaymentDeclinedException(card);
        }
        balances.put(card, balance - cents);
        return "PAY-" + nextPayment++;
    }
}
