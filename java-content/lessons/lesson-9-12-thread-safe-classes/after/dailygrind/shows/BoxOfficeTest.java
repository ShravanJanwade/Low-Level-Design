package dailygrind.shows;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Box office")
class BoxOfficeTest {
    @Test
    @DisplayName("the till sells a free seat")
    void tillSellsFreeSeat() {
        BoxOffice boxOffice = new BoxOffice("jazz", "poetry");

        assertTrue(new Till(boxOffice).sell("jazz", 1, "Ana"));
    }

    @Test
    @DisplayName("the website cannot sell a seat the till already sold")
    void noDoubleSale() {
        BoxOffice boxOffice = new BoxOffice("jazz", "poetry");
        new Till(boxOffice).sell("jazz", 1, "Ana");

        assertFalse(new WebShop(boxOffice).order("jazz", 1, "ben@mail.test"));
        assertEquals(Optional.of("Ana"), boxOffice.holderOf("jazz", 1));
    }

    @Test
    @DisplayName("seat 1 at another show is a different seat")
    void showsAreSeparate() {
        BoxOffice boxOffice = new BoxOffice("jazz", "poetry");
        new Till(boxOffice).sell("jazz", 1, "Ana");

        assertTrue(new WebShop(boxOffice).order("poetry", 1, "ben@mail.test"));
    }
}
