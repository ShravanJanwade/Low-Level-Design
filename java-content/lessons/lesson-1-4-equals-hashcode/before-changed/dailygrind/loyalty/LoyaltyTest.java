package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty features")
class LoyaltyTest {
    @Test
    @DisplayName("stamps added under a typed id are found again")
    void stampsByTypedId() {
        StampBook book = new StampBook();
        book.addStamp(new CustomerId("C-42"));
        book.addStamp(new CustomerId("C-42"));
        assertEquals(2, book.stampsFor(new CustomerId("C-42")));
    }

    @Test
    @DisplayName("a customer who visits twice is counted once")
    void visitsCountedOnce() {
        VisitLog log = new VisitLog();
        log.recordVisit(new CustomerId("C-42"));
        log.recordVisit(new CustomerId("C-42"));
        assertEquals(1, log.visitorCount());
    }

    @Test
    @DisplayName("a favorite drink is found by a typed id")
    void favoriteByTypedId() {
        FavoriteDrinks favorites = new FavoriteDrinks();
        favorites.remember(new CustomerId("C-42"), "flat white");
        assertEquals(Optional.of("flat white"), favorites.favoriteOf(new CustomerId("C-42")));
    }

    @Test
    @DisplayName("an id typed in lower case with spaces still matches")
    void sloppyTypingMatches() {
        StampBook book = new StampBook();
        book.addStamp(new CustomerId("C-42"));
        assertEquals(1, book.stampsFor(new CustomerId(" c-42 ")));
    }
}
