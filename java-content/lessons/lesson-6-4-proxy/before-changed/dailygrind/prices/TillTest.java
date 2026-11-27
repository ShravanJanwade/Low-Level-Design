package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    private final SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L));
    private final Till till = new Till(supplier);

    @Test
    @DisplayName("rings up a drink at its price")
    void ringsPrice() {
        assertEquals(450, till.ring("latte"));
    }

    @Test
    @DisplayName("asks the supplier only once for a price it has seen")
    void savesPrices() {
        till.ring("latte");
        till.ring("latte");
        assertEquals(1, supplier.calls());
    }

    @Test
    @DisplayName("asks the supplier again after forgetting its prices")
    void forgetsPrices() {
        till.ring("latte");
        till.forgetPrices();
        till.ring("latte");
        assertEquals(2, supplier.calls());
    }
}
