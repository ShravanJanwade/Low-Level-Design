package dailygrind.loyalty;

import java.time.Duration;
import java.time.Instant;

/** Gives loyalty stamps; five from the last 30 days earn a free drink. It builds its own storage and reads the system clock. */
public class StampService {
    private static final int STAMPS_FOR_FREE_DRINK = 5;
    private static final Duration STAMP_LIFETIME = Duration.ofDays(30);
    private final StampRepository repository = new SqlStampRepository("jdbc:mysql://grind-db/loyalty");

    public void addStamp(String customer) {
        repository.save(new Stamp(customer, Instant.now()));
    }

    public int liveStamps(String customer) {
        Instant cutoff = Instant.now().minus(STAMP_LIFETIME);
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
