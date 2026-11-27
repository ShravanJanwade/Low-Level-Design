package dailygrind.shows;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicInteger;

/** Draws each show's seat chart the first time anyone asks for it, and never twice. */
public final class SeatCharts {
    private final ConcurrentMap<String, String> charts = new ConcurrentHashMap<>();
    private final AtomicInteger drawn = new AtomicInteger();

    public String chartFor(String showId) {
        return charts.computeIfAbsent(showId, this::draw);
    }

    public int drawn() {
        return drawn.get();
    }

    private String draw(String showId) {
        drawn.incrementAndGet();
        return showId + ": 40 seats in 5 rows";
    }
}
