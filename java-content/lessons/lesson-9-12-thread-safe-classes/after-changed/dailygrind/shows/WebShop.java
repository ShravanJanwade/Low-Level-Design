package dailygrind.shows;

import java.util.Objects;

/** The website's booking page. It knows nothing about locks. */
public final class WebShop {
    private final BoxOffice boxOffice;

    public WebShop(BoxOffice boxOffice) {
        this.boxOffice = Objects.requireNonNull(boxOffice, "boxOffice");
    }

    public boolean order(String show, int seat, String email) {
        return boxOffice.book(show, seat, email);
    }
}
