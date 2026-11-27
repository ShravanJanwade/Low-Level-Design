package dailygrind.giftcards;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Owns every gift card balance and the day's takings; changes them one payment at a time. */
public final class PaymentDesk {
    private final Map<String, Long> balances = new HashMap<>(); // guarded by this
    private long takingsCents; // guarded by this

    /** Adds a new card with its starting balance. */
    public synchronized void issue(String card, long balanceCents) {
        Objects.requireNonNull(card, "card");
        if (balanceCents <= 0) {
            throw new IllegalArgumentException("A card needs a positive balance");
        }
        if (balances.putIfAbsent(card, balanceCents) != null) {
            throw new IllegalArgumentException(card + " already exists");
        }
    }

    /** Takes the payment if the card covers it, and adds it to the takings. */
    public synchronized boolean pay(String card, long amountCents) {
        long balance = balanceOf(card);
        if (amountCents > balance) {
            return false;
        }
        balances.put(card, balance - amountCents);
        takingsCents += amountCents;
        return true;
    }

    public synchronized long balanceOf(String card) {
        Long balance = balances.get(card);
        if (balance == null) {
            throw new IllegalArgumentException("No card called " + card);
        }
        return balance;
    }

    public synchronized long takingsCents() {
        return takingsCents;
    }
}
