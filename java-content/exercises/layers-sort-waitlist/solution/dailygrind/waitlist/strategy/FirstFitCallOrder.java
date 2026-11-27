package dailygrind.waitlist.strategy;

import dailygrind.waitlist.model.WaitingParty;
import java.util.List;
import java.util.Optional;

/** Calls the first party in line that fits the free table. */
public final class FirstFitCallOrder implements CallOrder {
    @Override
    public Optional<WaitingParty> pick(List<WaitingParty> line, int freeSeats) {
        return line.stream().filter(party -> party.fits(freeSeats)).findFirst();
    }
}
