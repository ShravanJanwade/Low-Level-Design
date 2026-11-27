package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Seats for every evening show. Each show has its own lock, so shows never wait for each other. */
public final class BoxOffice {
    private final Map<String, Show> shows; // built in the constructor and never changed

    public BoxOffice(String... names) {
        Map<String, Show> byName = new HashMap<>();
        for (String name : names) {
            byName.put(name, new Show());
        }
        this.shows = Map.copyOf(byName);
    }

    /** Sells the seat to the customer; false if someone already holds it. */
    public boolean book(String show, int seat, String customer) {
        return showCalled(show).book(seat, customer);
    }

    public Optional<String> holderOf(String show, int seat) {
        return showCalled(show).holderOf(seat);
    }

    private Show showCalled(String name) {
        Show show = shows.get(name);
        if (show == null) {
            throw new IllegalArgumentException("No show called " + name);
        }
        return show;
    }
}
