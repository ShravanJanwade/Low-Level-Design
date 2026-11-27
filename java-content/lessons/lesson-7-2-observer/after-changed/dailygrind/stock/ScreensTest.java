package dailygrind.stock;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Stock screens")
class ScreensTest {
    @Test
    @DisplayName("the menu board shows an ingredient as sold out only at zero")
    void menuBoard() {
        MenuBoard board = new MenuBoard();
        board.stockChanged("Oat milk", 0);
        board.stockChanged("Beans", 1);
        assertEquals(List.of("Oat milk"), board.soldOut());
    }

    @Test
    @DisplayName("the reorder list holds ingredients at three units or fewer")
    void reorderList() {
        ReorderList reorders = new ReorderList();
        reorders.stockChanged("Beans", 3);
        reorders.stockChanged("Oat milk", 4);
        assertEquals(List.of("Beans"), reorders.items());
    }
}
