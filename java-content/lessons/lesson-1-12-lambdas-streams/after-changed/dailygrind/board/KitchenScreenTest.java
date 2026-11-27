package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KitchenScreen")
class KitchenScreenTest {
    @Test
    @DisplayName("shows only the oat-milk orders")
    void oatMilkOrders() {
        Order latte = new Order("Ana", "latte", 450, true);
        Order oatLatte = new Order("Ben", "oat latte", 2_400, false);
        KitchenScreen screen = new KitchenScreen(new OrderBoard(List.of(latte, oatLatte)));
        assertEquals(List.of(oatLatte), screen.oatMilkOrders());
    }
}
