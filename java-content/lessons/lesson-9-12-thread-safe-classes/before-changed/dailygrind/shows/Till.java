package dailygrind.shows;

import java.util.Objects;

/** The café's till. Like every caller, it locks the show's lock for each sale. */
public final class Till {
    private final BoxOffice boxOffice;

    public Till(BoxOffice boxOffice) {
        this.boxOffice = Objects.requireNonNull(boxOffice, "boxOffice");
    }

    public boolean sell(String show, int seat, String customer) {
        synchronized (boxOffice.lockFor(show)) {
            if (!boxOffice.isFree(show, seat)) {
                return false;
            }
            boxOffice.reserve(show, seat, customer);
            return true;
        }
    }
}
