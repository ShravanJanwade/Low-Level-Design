package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pickup board")
class BoardTest {
    @Test
    @DisplayName("the board shows the manager's latest settings")
    void showsLatestSettings() {
        BoardRefresher board = new BoardRefresher(new BoardSettings("Ready for pickup", 3));

        new ManagerConsole(board).switchToLastOrders();

        assertEquals("Last orders (up to 5 orders)", board.render());
    }

    @Test
    @DisplayName("a board drawing on its own thread sees a change made from the manager's thread")
    void boardThreadSeesTheChange() throws InterruptedException {
        BoardRefresher board = new BoardRefresher(new BoardSettings("Ready for pickup", 3));
        AtomicReference<String> seen = new AtomicReference<>();
        Thread boardThread = new Thread(() -> seen.set(drawUntilLastOrders(board)));
        boardThread.setDaemon(true);
        boardThread.start();

        new ManagerConsole(board).switchToLastOrders();
        boardThread.join(5_000);

        assertEquals("Last orders (up to 5 orders)", seen.get());
    }

    private static String drawUntilLastOrders(BoardRefresher board) {
        String frame = board.render();
        while (!frame.startsWith("Last orders")) {
            frame = board.render();
        }
        return frame;
    }
}
