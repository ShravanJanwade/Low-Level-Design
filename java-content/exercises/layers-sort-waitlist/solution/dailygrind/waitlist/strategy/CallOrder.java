package dailygrind.waitlist.strategy;

import dailygrind.waitlist.model.WaitingParty;
import java.util.List;
import java.util.Optional;

/** Decides which waiting party to call when a table comes free. */
public interface CallOrder {
    Optional<WaitingParty> pick(List<WaitingParty> line, int freeSeats);
}
