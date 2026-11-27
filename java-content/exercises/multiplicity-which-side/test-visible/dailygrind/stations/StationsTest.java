package dailygrind.stations;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders, stations and baristas")
class StationsTest {
    @Test
    @DisplayName("a dine-in ticket names the drink and the table")
    void dineInTicket() {
        assertEquals("Latte for table 4", new Order(new Drink("Latte"), new Table(4)).ticket());
    }

    @Test
    @DisplayName("a takeaway ticket says it is to take away")
    void takeawayTicket() {
        assertEquals("Latte to take away", new Order(new Drink("Latte")).ticket());
    }

    @Test
    @DisplayName("assigning a barista links both sides")
    void assignLinksBothSides() {
        Station espresso = new Station("espresso");
        Barista ana = new Barista("Ana");
        espresso.assign(ana);
        assertEquals(Optional.of(ana), espresso.barista());
        assertEquals(Optional.of(espresso), ana.station());
    }

    @Test
    @DisplayName("moving a barista to another station frees the old station")
    void movingFreesTheOldStation() {
        Station espresso = new Station("espresso");
        Station brew = new Station("brew bar");
        Barista ana = new Barista("Ana");
        espresso.assign(ana);
        brew.assign(ana);
        assertEquals(Optional.empty(), espresso.barista());
        assertEquals(Optional.of(brew), ana.station());
    }
}
