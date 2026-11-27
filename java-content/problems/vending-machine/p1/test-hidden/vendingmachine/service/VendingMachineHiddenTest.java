package vendingmachine.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Status;

@DisplayName("VendingMachine, part 1, hidden cases")
class VendingMachineHiddenTest {
    private static final Product COLA = new Product("Cola", 125);
    private static final Product GUM = new Product("Gum", 10);

    private final VendingMachine machine = new VendingMachine(Map.of("A1", COLA, "C3", GUM));

    @Test
    @DisplayName("choosing again while a product is selected is refused")
    void secondChoice() {
        machine.select("A1");

        assertThrows(ActionNotAllowedException.class, () -> machine.select("C3"));
        assertEquals(Status.SELECTED, machine.status());
    }

    @Test
    @DisplayName("choosing while the tray is full is refused")
    void choiceBeforeCollecting() {
        machine.select("C3");
        machine.insert(Coin.DIME);

        assertThrows(ActionNotAllowedException.class, () -> machine.select("A1"));
        assertEquals(Status.DISPENSED, machine.status());
    }

    @Test
    @DisplayName("inserting a coin while the tray is full is refused")
    void coinBeforeCollecting() {
        machine.select("C3");
        machine.insert(Coin.DIME);

        assertThrows(ActionNotAllowedException.class, () -> machine.insert(Coin.DIME));
    }

    @Test
    @DisplayName("cancel with nothing chosen is refused")
    void cancelWhenIdle() {
        assertThrows(ActionNotAllowedException.class, machine::cancel);
    }

    @Test
    @DisplayName("collect with an empty tray is refused")
    void collectWhenIdle() {
        assertThrows(ActionNotAllowedException.class, machine::collect);
    }

    @Test
    @DisplayName("change for 90 cents is three quarters, a dime and a nickel")
    void ninetyCents() {
        machine.select("C3");
        machine.insert(Coin.DOLLAR);

        assertEquals(
                List.of(Coin.QUARTER, Coin.QUARTER, Coin.QUARTER, Coin.DIME, Coin.NICKEL),
                machine.collect().coins());
    }

    @Test
    @DisplayName("cancel gives back exactly the coins inserted, in order")
    void refundKeepsTheCoins() {
        machine.select("A1");
        machine.insert(Coin.DOLLAR);
        machine.insert(Coin.NICKEL);

        machine.cancel();

        assertEquals(List.of(Coin.DOLLAR, Coin.NICKEL), machine.collect().coins());
    }

    @Test
    @DisplayName("several coins can cover the price, and the last one may need change")
    void severalCoins() {
        machine.select("A1");
        machine.insert(Coin.QUARTER);
        machine.insert(Coin.QUARTER);
        machine.insert(Coin.QUARTER);
        machine.insert(Coin.DOLLAR);

        assertEquals(new Pickup(List.of(COLA), List.of(Coin.QUARTER, Coin.QUARTER)), machine.collect());
    }

    @Test
    @DisplayName("the next customer can buy once the tray is collected")
    void nextCustomer() {
        machine.select("C3");
        machine.insert(Coin.DIME);
        machine.collect();

        machine.select("C3");
        machine.insert(Coin.NICKEL);
        machine.insert(Coin.NICKEL);

        assertEquals(new Pickup(List.of(GUM), List.of()), machine.collect());
    }

    @Test
    @DisplayName("a machine needs at least one product")
    void needsAProduct() {
        assertThrows(IllegalArgumentException.class, () -> new VendingMachine(Map.of()));
    }

    @Test
    @DisplayName("a null coin fails fast with NullPointerException")
    void nullCoin() {
        machine.select("A1");

        assertThrows(NullPointerException.class, () -> machine.insert(null));
        assertEquals(0, machine.balanceCents());
    }
}
