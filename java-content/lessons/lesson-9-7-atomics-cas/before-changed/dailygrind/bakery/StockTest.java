package dailygrind.bakery;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Croissant stock")
class StockTest {
    @Test
    @DisplayName("a sale takes one croissant out of the case")
    void saleTakesOne() {
        CroissantStock stock = new CroissantStock(5);

        assertTrue(new Till(stock).sellCroissant());

        assertEquals(4, stock.left());
    }

    @Test
    @DisplayName("the till, the app and the kiosk sell from the same case")
    void sellersShareTheCase() {
        CroissantStock stock = new CroissantStock(5);

        new Till(stock).sellCroissant();
        new OrderApp(stock).preOrderCroissant();
        new Kiosk(stock).buyCroissant();

        assertEquals(2, stock.left());
    }

    @Test
    @DisplayName("a customer is turned away when the case is empty")
    void emptyCase() {
        assertFalse(new Till(new CroissantStock(0)).sellCroissant());
    }
}
