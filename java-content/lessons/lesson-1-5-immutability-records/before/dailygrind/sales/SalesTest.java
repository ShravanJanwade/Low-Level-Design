package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sales records")
class SalesTest {
    @Test
    @DisplayName("a receipt keeps the price paid after the menu price changes")
    void receiptKeepsPricePaid() {
        MenuItem latte = new MenuItem("Latte", 450);
        Receipt receipt = new Receipt(List.of(latte));
        latte.setPriceCents(360);
        assertEquals(450, receipt.totalCents());
    }

    @Test
    @DisplayName("a remembered favorite keeps its price after the menu changes")
    void favoriteKeepsPrice() {
        MenuItem mocha = new MenuItem("Mocha", 500);
        Favorites favorites = new Favorites();
        favorites.remember("Ana", mocha);
        mocha.setPriceCents(550);
        assertEquals(500, favorites.usualFor("Ana").orElseThrow().getPriceCents());
    }

    @Test
    @DisplayName("a receipt adds up every item")
    void receiptAddsUp() {
        Receipt receipt = new Receipt(List.of(new MenuItem("Latte", 450), new MenuItem("Muffin", 300)));
        assertEquals(750, receipt.totalCents());
    }
}
