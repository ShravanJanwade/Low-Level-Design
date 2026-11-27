package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pickup board")
class BoardTest {
    @Test
    @DisplayName("the board shows the manager's latest settings")
    void showsLatestSettings() {
        BoardSettings settings = new BoardSettings("Ready for pickup", 3);
        BoardRefresher board = new BoardRefresher(settings);

        new ManagerConsole(settings).switchToLastOrders();

        assertEquals("Last orders (up to 5 orders)", board.render());
    }
}
