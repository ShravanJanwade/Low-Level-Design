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

@DisplayName("VendingMachine, part 3")
class VendingMachineTest {
    private static final Product COLA = new Product("Cola", 125);
    private static final Product CHIPS = new Product("Chips", 65);
    private static final Product WATER = new Product("Water", 100);
    private static final Product JUICE = new Product("Juice", 150);

    /** A1 Cola x2, A2 Chips x1, B1 Water x3, B2 Juice x0. */
    private final VendingMachine machine = new VendingMachine(List.of(
            new Slot("A1", COLA, 2), new Slot("A2", CHIPS, 1), new Slot("B1", WATER, 3), new Slot("B2", JUICE, 0)));

    @Test
    @DisplayName("a new machine with stock waits IDLE for a choice")
    void startsIdle() {
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("choosing a product moves the machine to SELECTED")
    void selectMovesToSelected() {
        machine.select("A1");

        assertEquals(Status.SELECTED, machine.status());
    }

    @Test
    @DisplayName("paying the exact price drops the product with no change")
    void exactPayment() {
        machine.select("B1");
        machine.insert(Coin.DOLLAR);

        assertEquals(Status.DISPENSED, machine.status());
        assertEquals(new Pickup(List.of(WATER), List.of()), machine.collect());
    }

    @Test
    @DisplayName("overpaying gives change in the fewest coins, largest first")
    void changeLargestFirst() {
        machine.select("A2");
        machine.insert(Coin.DOLLAR);

        assertEquals(new Pickup(List.of(CHIPS), List.of(Coin.QUARTER, Coin.DIME)), machine.collect());
    }

    @Test
    @DisplayName("coins short of the price keep the machine waiting and add up the balance")
    void shortOfThePrice() {
        machine.select("A1");
        machine.insert(Coin.QUARTER);
        machine.insert(Coin.QUARTER);

        assertEquals(Status.SELECTED, machine.status());
        assertEquals(50, machine.balanceCents());
    }

    @Test
    @DisplayName("cancel puts the inserted coins in the tray, and collect gives them back")
    void cancelRefundsThroughTheTray() {
        machine.select("A1");
        machine.insert(Coin.QUARTER);
        machine.insert(Coin.DIME);

        machine.cancel();

        assertEquals(new Pickup(List.of(), List.of(Coin.QUARTER, Coin.DIME)), machine.collect());
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("inserting a coin before choosing a product is refused")
    void coinBeforeChoice() {
        assertThrows(ActionNotAllowedException.class, () -> machine.insert(Coin.QUARTER));
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("an unknown slot code is refused and the machine stays IDLE")
    void unknownCode() {
        assertThrows(UnknownProductException.class, () -> machine.select("Z9"));
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("stockOf reports how many items a slot holds")
    void stockOf() {
        assertEquals(2, machine.stockOf("A1"));
        assertEquals(0, machine.stockOf("B2"));
    }

    @Test
    @DisplayName("a sale takes one item from its slot")
    void saleTakesStock() {
        machine.select("A1");
        machine.insert(Coin.DOLLAR);
        machine.insert(Coin.QUARTER);

        assertEquals(1, machine.stockOf("A1"));
    }

    @Test
    @DisplayName("choosing an empty slot throws SoldOutException and the machine stays IDLE")
    void emptySlot() {
        assertThrows(SoldOutException.class, () -> machine.select("B2"));
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("other slots can still be bought when one is empty")
    void otherSlotsStillSell() {
        machine.select("A2");
        machine.insert(Coin.DOLLAR);
        machine.collect();

        machine.select("B1");

        assertEquals(Status.SELECTED, machine.status());
    }

    @Test
    @DisplayName("selling the last item makes the machine SOLD_OUT once the tray is collected")
    void lastSaleSellsOut() {
        VendingMachine small = new VendingMachine(List.of(new Slot("A2", CHIPS, 1)));
        small.select("A2");
        small.insert(Coin.DOLLAR);
        assertEquals(Status.DISPENSED, small.status());

        small.collect();

        assertEquals(Status.SOLD_OUT, small.status());
    }

    @Test
    @DisplayName("a SOLD_OUT machine refuses coins")
    void soldOutRefusesCoins() {
        VendingMachine empty = new VendingMachine(List.of(new Slot("A1", COLA, 0)));

        assertThrows(ActionNotAllowedException.class, () -> empty.insert(Coin.QUARTER));
    }

    @Test
    @DisplayName("a machine built with no stock starts SOLD_OUT")
    void emptyMachineStartsSoldOut() {
        VendingMachine empty = new VendingMachine(List.of(new Slot("A1", COLA, 0), new Slot("A2", CHIPS, 0)));

        assertEquals(Status.SOLD_OUT, empty.status());
    }
}
