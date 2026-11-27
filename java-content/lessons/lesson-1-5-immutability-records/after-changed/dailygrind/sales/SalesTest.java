package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales records")
class SalesTest {
    @Test
    @DisplayName("a receipt keeps the price paid after the menu price changes")
    void receiptKeepsPricePaid() {
        MenuItem latte = new MenuItem("Latte", 450, false);
        Receipt receipt = new Receipt(List.of(latte));
        MenuItem happyHour = latte.withPriceCents(360);
        assertEquals(450, receipt.totalCents());
        assertEquals(360, happyHour.priceCents());
    }

    @Test
    @DisplayName("a remembered favorite keeps its price after the menu changes")
    void favoriteKeepsPrice() {
        MenuItem mocha = new MenuItem("Mocha", 500, false);
        Favorites favorites = new Favorites();
        favorites.remember("Ana", mocha);
        MenuItem pricier = mocha.withPriceCents(550);
        assertEquals(500, favorites.usualFor("Ana").orElseThrow().priceCents());
        assertEquals(550, pricier.priceCents());
    }

    @Test
    @DisplayName("a receipt adds up every item")
    void receiptAddsUp() {
        Receipt receipt = new Receipt(List.of(new MenuItem("Latte", 450, false), new MenuItem("Muffin", 300, false)));
        assertEquals(750, receipt.totalCents());
    }

    @Test
    @DisplayName("a receipt keeps the vegan flag")
    void receiptKeepsVeganFlag() {
        Receipt receipt = new Receipt(List.of(new MenuItem("Oat latte", 480, true)));
        assertTrue(receipt.items().get(0).vegan());
    }

    @Test
    @DisplayName("a remembered favorite keeps the vegan flag")
    void favoriteKeepsVeganFlag() {
        Favorites favorites = new Favorites();
        favorites.remember("Ana", new MenuItem("Oat latte", 480, true));
        assertTrue(favorites.usualFor("Ana").orElseThrow().vegan());
    }
}
