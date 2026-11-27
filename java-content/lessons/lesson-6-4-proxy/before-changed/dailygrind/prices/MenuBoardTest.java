package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MenuBoard")
class MenuBoardTest {
    private final SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L));
    private final MenuBoard board = new MenuBoard(supplier);

    @Test
    @DisplayName("shows a drink with its price")
    void showsPrice() {
        assertEquals("latte 450", board.line("latte"));
    }

    @Test
    @DisplayName("asks the supplier only once for a price it has seen")
    void savesPrices() {
        board.line("latte");
        board.line("latte");
        assertEquals(1, supplier.calls());
    }

    @Test
    @DisplayName("asks the supplier again after forgetting its prices")
    void forgetsPrices() {
        board.line("latte");
        board.forgetPrices();
        board.line("latte");
        assertEquals(2, supplier.calls());
    }
}
