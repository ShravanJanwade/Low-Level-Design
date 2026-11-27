package dailygrind.payments;

import java.util.ArrayList;
import java.util.List;

/** Talks to the café's Acme card reader, simulated: it approves every charge and logs each call. */
public final class AcmeTerminal implements CardTerminal {
    private final List<String> log = new ArrayList<>();
    private int nextApproval = 1;

    @Override
    public String charge(long cents) {
        String approval = "ACME-" + nextApproval++;
        log.add("charge " + cents + " " + approval);
        return approval;
    }

    @Override
    public void refund(String approval, long cents) {
        log.add("refund " + cents + " " + approval);
    }

    public List<String> log() {
        return List.copyOf(log);
    }
}
