package dailygrind.payments;

import java.util.ArrayList;
import java.util.List;

/** Talks to the café's Acme card reader, simulated: it approves every charge and logs each call. */
public final class AcmeTerminal {
    private final List<String> log = new ArrayList<>();
    private int nextApproval = 1;

    public String charge(long cents) {
        String approval = "ACME-" + nextApproval++;
        log.add("charge " + cents + " " + approval);
        return approval;
    }

    public void refund(String approval, long cents) {
        log.add("refund " + cents + " " + approval);
    }

    public List<String> log() {
        return List.copyOf(log);
    }
}
