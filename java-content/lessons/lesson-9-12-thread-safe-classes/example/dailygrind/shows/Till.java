package dailygrind.shows;

import java.util.Objects;

/** One till. Its sale count is confined to the thread running the till, so it needs no lock. */
public final class Till {
    private final String name;
    private final BoxOffice boxOffice;
    private int sold; // confined: only the thread running this till reads or writes it

    public Till(String name, BoxOffice boxOffice) {
        this.name = Objects.requireNonNull(name, "name");
        this.boxOffice = Objects.requireNonNull(boxOffice, "boxOffice");
    }

    public void sell(String showId, int seat, String customer) {
        if (boxOffice.book(showId, seat, customer)) {
            sold++;
        }
    }

    public String name() {
        return name;
    }

    public int sold() {
        return sold;
    }
}
