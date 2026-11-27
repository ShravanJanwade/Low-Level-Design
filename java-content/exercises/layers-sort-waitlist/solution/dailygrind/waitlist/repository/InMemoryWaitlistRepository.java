package dailygrind.waitlist.repository;

import dailygrind.waitlist.model.WaitingParty;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Keeps the line in memory, in joining order. */
public final class InMemoryWaitlistRepository implements WaitlistRepository {
    private final Map<Integer, WaitingParty> line = new LinkedHashMap<>();
    private int lastTicket;

    @Override
    public int nextTicket() {
        lastTicket++;
        return lastTicket;
    }

    @Override
    public void add(WaitingParty party) {
        line.put(party.ticket(), party);
    }

    @Override
    public List<WaitingParty> inLine() {
        return List.copyOf(line.values());
    }

    @Override
    public void remove(int ticket) {
        line.remove(ticket);
    }
}
