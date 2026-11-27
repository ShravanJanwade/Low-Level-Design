package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderBoard")
class OrderBoardTest {
    private static final Order ANA = new Order("Ana", "latte", 450, true);
    private static final Order BEN = new Order("Ben", "oat latte", 2_400, false);
    private final OrderBoard board = new OrderBoard(List.of(ANA, BEN));

    @Test
    @DisplayName("lists the unpaid orders")
    void unpaid() {
        assertEquals(List.of(BEN), board.unpaid());
    }

    @Test
    @DisplayName("lists orders of 20 dollars or more")
    void largeOrders() {
        assertEquals(List.of(BEN), board.largeOrders());
    }

    @Test
    @DisplayName("lists the oat-milk orders")
    void oatMilkOrders() {
        assertEquals(List.of(BEN), board.oatMilkOrders());
    }
}
