package dailygrind.shows;

import java.util.Objects;

/** The website's booking page. It has to remember the same lock as the till. */
public final class WebShop {
    private final BoxOffice boxOffice;

    public WebShop(BoxOffice boxOffice) {
        this.boxOffice = Objects.requireNonNull(boxOffice, "boxOffice");
    }

    public boolean order(String show, int seat, String email) {
        synchronized (boxOffice.lockFor(show)) {
            if (!boxOffice.isFree(show, seat)) {
                return false;
            }
            boxOffice.reserve(show, seat, email);
            return true;
        }
    }
}
