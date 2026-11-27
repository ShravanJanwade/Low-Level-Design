package dailygrind.shows;

import java.util.Objects;

/** The café's till. The box office guards itself, so the till just asks for a seat. */
public final class Till {
    private final BoxOffice boxOffice;

    public Till(BoxOffice boxOffice) {
        this.boxOffice = Objects.requireNonNull(boxOffice, "boxOffice");
    }

    public boolean sell(String show, int seat, String customer) {
        return boxOffice.book(show, seat, customer);
    }
}
