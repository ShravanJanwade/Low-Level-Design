package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CachingPriceService")
class CachingPriceServiceTest {
    private final SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L, "mocha", 480L));
    private final CachingPriceService prices = new CachingPriceService(supplier);

    @Test
    @DisplayName("returns the supplier's price")
    void returnsPrice() {
        assertEquals(450, prices.priceCents("latte"));
    }

    @Test
    @DisplayName("asks the supplier only once per item")
    void savesPrices() {
        prices.priceCents("latte");
        prices.priceCents("latte");
        prices.priceCents("mocha");
        assertEquals(2, supplier.calls());
    }

    @Test
    @DisplayName("the board and the till share one set of saved prices")
    void screensShareTheCache() {
        new MenuBoard(prices).line("latte");
        new Till(prices).ring("latte");
        assertEquals(1, supplier.calls());
    }

    @Test
    @DisplayName("asks the supplier again after a refresh")
    void refreshForgetsPrices() {
        prices.priceCents("latte");
        prices.refresh();
        prices.priceCents("latte");
        assertEquals(2, supplier.calls());
    }
}
