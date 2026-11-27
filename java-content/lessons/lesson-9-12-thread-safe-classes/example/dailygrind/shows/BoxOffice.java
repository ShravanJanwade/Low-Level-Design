package dailygrind.shows;

import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/** Sells seats for every show. Each show guards its own seats, so no show waits for another. */
public final class BoxOffice {
    private final ConcurrentMap<String, Show> shows = new ConcurrentHashMap<>();

    /** Puts a show on sale. Safe to call while other shows are selling. */
    public void announce(ShowInfo info) {
        Show show = new Show(info);
        if (shows.putIfAbsent(info.id(), show) != null) {
            throw new IllegalArgumentException("Already on sale: " + info.id());
        }
    }

    public boolean book(String showId, int seat, String customer) {
        return show(showId).book(seat, customer);
    }

    public int seatsLeft(String showId) {
        return show(showId).seatsLeft();
    }

    public Optional<String> holderOf(String showId, int seat) {
        return show(showId).holderOf(seat);
    }

    private Show show(String showId) {
        Show show = shows.get(showId);
        if (show == null) {
            throw new IllegalArgumentException("No show called " + showId);
        }
        return show;
    }
}
