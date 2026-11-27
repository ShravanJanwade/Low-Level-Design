package dailygrind.giftcards;

import java.util.ArrayList;
import java.util.List;

/**
 * A Daily Grind gift card. Not thread-safe: every caller must lock the card around its reads and
 * writes, and add a statement line inside the same lock.
 */
public final class GiftCard {
    private long balanceCents;
    private final List<String> statement = new ArrayList<>();

    public GiftCard(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public long getBalanceCents() {
        return balanceCents;
    }

    public void setBalanceCents(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public void addLine(String line) {
        statement.add(line);
    }

    public List<String> statement() {
        return List.copyOf(statement);
    }
}
