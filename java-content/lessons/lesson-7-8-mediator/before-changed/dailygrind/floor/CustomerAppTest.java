package dailygrind.floor;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Customer app")
class CustomerAppTest {
    @Test
    @DisplayName("the app follows an order from placed to ready, and pauses coffee when the beans run out")
    void followsTheFloor() {
        CustomerApp app = new CustomerApp();
        PickupBoard board = new PickupBoard();
        BaristaScreen screen = new BaristaScreen(board, app);
        Till till = new Till(screen, app);
        EspressoMachine machine = new EspressoMachine(till, screen, app);

        till.placeOrder(12, "latte");
        screen.markDone(12);
        machine.beansOut();

        assertEquals("app: #12 received, #12 is ready, coffee is paused", app.display());
    }
}
