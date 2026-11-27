package vendingmachine.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;

@DisplayName("Out of service")
class OutOfServiceTest {
    private final VendingMachine machine =
            new VendingMachine(List.of(new Slot("A1", new Product("Cola", 125), 1)));

    @Test
    @DisplayName("an out-of-service machine refuses customers and refills")
    void refusesEverything() {
        machine.takeOutOfService();

        assertEquals(Status.OUT_OF_SERVICE, machine.status());
        assertThrows(ActionNotAllowedException.class, () -> machine.select("A1"));
        assertThrows(ActionNotAllowedException.class, machine::startRefill);
    }

    @Test
    @DisplayName("returning to service goes back to IDLE, or SOLD_OUT when every slot is empty")
    void returnsByStock() {
        machine.takeOutOfService();
        machine.returnToService();
        assertEquals(Status.IDLE, machine.status());

        VendingMachine empty = new VendingMachine(List.of(new Slot("A1", new Product("Cola", 125), 0)));
        empty.takeOutOfService();
        empty.returnToService();
        assertEquals(Status.SOLD_OUT, empty.status());
    }

    @Test
    @DisplayName("a machine cannot go out of service while a customer is paying")
    void notMidPurchase() {
        machine.select("A1");
        machine.insert(Coin.QUARTER);

        assertThrows(ActionNotAllowedException.class, machine::takeOutOfService);
    }
}
