package dailygrind.payments;

import java.util.ArrayList;

/** Rings up orders, charges a card terminal, and keeps the day's approval codes. */
public class Till {
    private final CardTerminal terminal;
    private final ArrayList<String> approvals = new ArrayList<>();

    public Till(CardTerminal terminal) {
        this.terminal = terminal;
    }

    public String checkout(long totalCents) {
        if (totalCents <= 0) {
            throw new IllegalArgumentException("Nothing to charge");
        }
        String approval = terminal.charge(totalCents);
        approvals.add(approval);
        return approval;
    }

    public ArrayList<String> approvals() {
        return new ArrayList<>(approvals);
    }
}
