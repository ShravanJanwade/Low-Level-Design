package vendingmachine.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.exception.SoldOutException;
import vendingmachine.exception.UnknownProductException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;

@DisplayName("VendingMachine, part 3, hidden cases")
class VendingMachineHiddenTest {
    private static final Product COLA = new Product("Cola", 125);
    private static final Product GUM = new Product("Gum", 10);

    private final VendingMachine machine = new VendingMachine(List.of(new Slot("A1", COLA, 2), new Slot("C3", GUM, 1)));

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
        machine.select("A1");
        machine.insert(Coin.DOLLAR);
        machine.insert(Coin.QUARTER);

        assertThrows(ActionNotAllowedException.class, () -> machine.select("A1"));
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
    @DisplayName("a cancelled purchase takes nothing from the stock")
    void cancelKeepsStock() {
        machine.select("C3");
        machine.insert(Coin.NICKEL);
        machine.cancel();
        machine.collect();

        assertEquals(1, machine.stockOf("C3"));
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("the machine stays DISPENSED, not SOLD_OUT, until the last item is collected")
    void dispensedBeforeSoldOut() {
        VendingMachine small = new VendingMachine(List.of(new Slot("C3", GUM, 1)));
        small.select("C3");
        small.insert(Coin.DIME);

        assertEquals(Status.DISPENSED, small.status());
        assertEquals(new Pickup(List.of(GUM), List.of()), small.collect());
        assertEquals(Status.SOLD_OUT, small.status());
    }

    @Test
    @DisplayName("choosing in a SOLD_OUT machine throws SoldOutException")
    void choiceWhenSoldOut() {
        VendingMachine empty = new VendingMachine(List.of(new Slot("A1", COLA, 0)));

        assertThrows(SoldOutException.class, () -> empty.select("A1"));
        assertEquals(Status.SOLD_OUT, empty.status());
    }

    @Test
    @DisplayName("a SOLD_OUT machine still reports an unknown code as unknown")
    void unknownWhenSoldOut() {
        VendingMachine empty = new VendingMachine(List.of(new Slot("A1", COLA, 0)));

        assertThrows(UnknownProductException.class, () -> empty.select("Z9"));
    }

    @Test
    @DisplayName("stockOf an unknown slot throws UnknownProductException")
    void stockOfUnknown() {
        assertThrows(UnknownProductException.class, () -> machine.stockOf("Z9"));
    }

    @Test
    @DisplayName("two slots with the same code are rejected")
    void duplicateCodes() {
        List<Slot> twice = List.of(new Slot("A1", COLA, 1), new Slot("A1", GUM, 1));

        assertThrows(IllegalArgumentException.class, () -> new VendingMachine(twice));
    }

    @Test
    @DisplayName("a machine needs at least one slot")
    void needsASlot() {
        assertThrows(IllegalArgumentException.class, () -> new VendingMachine(List.of()));
    }

    @Test
    @DisplayName("a slot cannot hold a negative quantity")
    void negativeQuantity() {
        assertThrows(IllegalArgumentException.class, () -> new Slot("A1", COLA, -1));
    }

    @Test
    @DisplayName("a null coin fails fast with NullPointerException")
    void nullCoin() {
        machine.select("A1");

        assertThrows(NullPointerException.class, () -> machine.insert(null));
        assertEquals(0, machine.balanceCents());
    }
}
