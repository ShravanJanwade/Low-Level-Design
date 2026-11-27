package dailygrind.loyalty;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

/** Gives loyalty stamps; five from the last 30 days earn a free drink. Storage and time are handed in. */
public final class StampService {
    private static final int STAMPS_FOR_FREE_DRINK = 5;
    private static final Duration STAMP_LIFETIME = Duration.ofDays(30);
    private final StampRepository repository;
    private final Clock clock;

    public StampService(StampRepository repository, Clock clock) {
        this.repository = Objects.requireNonNull(repository, "repository");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public void addStamp(String customer) {
        repository.save(new Stamp(customer, clock.instant()));
    }

    public int liveStamps(String customer) {
        Instant cutoff = clock.instant().minus(STAMP_LIFETIME);
        int live = 0;
        for (Stamp stamp : repository.findByCustomer(customer)) {
            if (!stamp.earnedAt().isBefore(cutoff)) {
                live++;
            }
        }
        return live;
    }

    public boolean freeDrinkDue(String customer) {
        return liveStamps(customer) >= STAMPS_FOR_FREE_DRINK;
    }
}
