package splitwise;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

/** One expense: who paid, how much, and each participant's share, all in cents. Immutable. */
public record Expense(String id, String paidBy, long amountCents, Map<String, Long> shares) {
    public Expense {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(paidBy, "paidBy");
        shares = Collections.unmodifiableMap(new LinkedHashMap<>(shares));
    }
}
