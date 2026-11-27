package dailygrind.floor;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Café floor")
class FloorTest {
    private PickupBoard board;
    private BaristaScreen screen;
    private Till till;
    private EspressoMachine machine;

    @BeforeEach
    void wireTheFloor() {
        FloorHub hub = new FloorHub();
        board = new PickupBoard();
        screen = new BaristaScreen(hub);
        till = new Till(hub);
        machine = new EspressoMachine(hub);
        hub.connect(till, screen, board, new CustomerApp());
    }

    @Test
    @DisplayName("a placed order shows up on the barista screen")
    void orderReachesTheScreen() {
        till.placeOrder(12, "latte");
        assertEquals("screen: #12 latte", screen.display());
    }

    @Test
    @DisplayName("a finished drink moves to the pickup board")
    void finishedDrinkReachesTheBoard() {
        till.placeOrder(12, "latte");
        screen.markDone(12);
        assertEquals("board: ready [12]", board.display());
        assertEquals("screen: nothing to make", screen.display());
    }

    @Test
    @DisplayName("running out of beans stops the till and alerts the barista")
    void beansOutStopsTheTill() {
        machine.beansOut();
        assertEquals("#14 refused: out of beans", till.placeOrder(14, "americano"));
        assertEquals("screen: nothing to make | alert: refill the beans", screen.display());
    }
}
