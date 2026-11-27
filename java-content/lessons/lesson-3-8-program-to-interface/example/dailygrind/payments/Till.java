package dailygrind.payments;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Rings up orders, charges whatever card terminal it is given, and keeps the day's approval codes. */
public final class Till {
    private final CardTerminal terminal;
    private final List<String> approvals = new ArrayList<>();

    public Till(CardTerminal terminal) {
        this.terminal = Objects.requireNonNull(terminal, "terminal");
    }

    public String checkout(long totalCents) {
        if (totalCents <= 0) {
            throw new IllegalArgumentException("Nothing to charge");
        }
        String approval = terminal.charge(totalCents);
        approvals.add(approval);
        return approval;
    }

    public List<String> approvals() {
        return List.copyOf(approvals);
    }
}
