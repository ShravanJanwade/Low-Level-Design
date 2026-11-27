package dailygrind.waitlist.service;

import dailygrind.waitlist.exception.NobodyFitsException;
import dailygrind.waitlist.model.WaitingParty;
import dailygrind.waitlist.repository.WaitlistRepository;
import dailygrind.waitlist.strategy.CallOrder;
import java.util.Objects;

/** Runs the waitlist: parties join the line, and a free table calls the next party. */
public final class WaitlistService {
    private final WaitlistRepository line;
    private final CallOrder callOrder;

    public WaitlistService(WaitlistRepository line, CallOrder callOrder) {
        this.line = Objects.requireNonNull(line, "line");
        this.callOrder = Objects.requireNonNull(callOrder, "callOrder");
    }

    public WaitingParty join(String name, int size) {
        WaitingParty party = new WaitingParty(line.nextTicket(), name, size);
        line.add(party);
        return party;
    }

    public WaitingParty callNext(int freeSeats) {
        WaitingParty party =
                callOrder.pick(line.inLine(), freeSeats).orElseThrow(() -> new NobodyFitsException(freeSeats));
        line.remove(party.ticket());
        return party;
    }

    public int waiting() {
        return line.inLine().size();
    }
}
