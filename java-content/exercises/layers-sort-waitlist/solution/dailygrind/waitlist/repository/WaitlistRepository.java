package dailygrind.waitlist.repository;

import dailygrind.waitlist.model.WaitingParty;
import java.util.List;

/** Keeps the parties in line, in the order they joined. */
public interface WaitlistRepository {
    int nextTicket();

    void add(WaitingParty party);

    List<WaitingParty> inLine();

    void remove(int ticket);
}
