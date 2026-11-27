package dailygrind.payments;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Talks to the station branch's Zappy card reader, simulated. Its approval codes look different. */
public final class ZappyTerminal implements CardTerminal {
    private final List<String> refunds = new ArrayList<>();
    private int nextApproval = 1;

    @Override
    public String charge(long cents) {
        return String.format(Locale.ROOT, "Z%04d", nextApproval++);
    }

    @Override
    public void refund(String approval, long cents) {
        refunds.add(approval + " " + cents);
    }

    public List<String> refunds() {
        return List.copyOf(refunds);
    }
}
