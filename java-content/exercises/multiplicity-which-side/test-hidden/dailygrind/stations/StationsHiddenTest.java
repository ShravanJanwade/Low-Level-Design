package dailygrind.stations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders, stations and baristas, hidden cases")
class StationsHiddenTest {
    @Test
    @DisplayName("giving a station a new barista frees the previous barista")
    void newBaristaFreesThePreviousOne() {
        Station espresso = new Station("espresso");
        Barista ana = new Barista("Ana");
        Barista ben = new Barista("Ben");
        espresso.assign(ana);
        espresso.assign(ben);
        assertEquals(Optional.empty(), ana.station());
        assertEquals(Optional.of(espresso), ben.station());
        assertEquals(Optional.of(ben), espresso.barista());
    }

    @Test
    @DisplayName("releasing a station clears both sides")
    void releaseClearsBothSides() {
        Station espresso = new Station("espresso");
        Barista ana = new Barista("Ana");
        espresso.assign(ana);
        espresso.release();
        assertEquals(Optional.empty(), espresso.barista());
        assertEquals(Optional.empty(), ana.station());
    }

    @Test
    @DisplayName("releasing an empty station changes nothing")
    void releasingAnEmptyStation() {
        Station espresso = new Station("espresso");
        espresso.release();
        assertEquals(Optional.empty(), espresso.barista());
    }

    @Test
    @DisplayName("assigning the same barista twice keeps the link")
    void assigningTwiceKeepsTheLink() {
        Station espresso = new Station("espresso");
        Barista ana = new Barista("Ana");
        espresso.assign(ana);
        espresso.assign(ana);
        assertEquals(Optional.of(ana), espresso.barista());
        assertEquals(Optional.of(espresso), ana.station());
    }

    @Test
    @DisplayName("a takeaway order has no table, and a dine-in order has its table")
    void tableIsOptional() {
        Table four = new Table(4);
        assertEquals(Optional.empty(), new Order(new Drink("Latte")).table());
        assertEquals(Optional.of(four), new Order(new Drink("Latte"), four).table());
    }

    @Test
    @DisplayName("an order needs a drink")
    void orderNeedsADrink() {
        assertThrows(NullPointerException.class, () -> new Order(null));
    }
}
