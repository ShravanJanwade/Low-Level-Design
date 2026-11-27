package dailygrind.board;

import java.util.List;
import java.util.Objects;

/** The kitchen's screen: oat-milk orders, so the barista can steam oat milk in one batch. */
public final class KitchenScreen {
    private final OrderBoard board;

    public KitchenScreen(OrderBoard board) {
        this.board = Objects.requireNonNull(board, "board");
    }

    public List<Order> oatMilkOrders() {
        return board.matching(order -> order.drink().startsWith("oat"));
    }
}
