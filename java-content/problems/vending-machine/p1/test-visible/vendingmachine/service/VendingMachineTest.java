package vendingmachine.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.exception.UnknownProductException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Status;

@DisplayName("VendingMachine, part 1")
class VendingMachineTest {
    private static final Product COLA = new Product("Cola", 125);
    private static final Product CHIPS = new Product("Chips", 65);
    private static final Product WATER = new Product("Water", 100);

    private final VendingMachine machine = new VendingMachine(Map.of("A1", COLA, "A2", CHIPS, "B1", WATER));

    @Test
    @DisplayName("a new machine waits IDLE for a choice")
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

        assertEquals(Status.DISPENSED, machine.status());
        assertEquals(new Pickup(List.of(), List.of(Coin.QUARTER, Coin.DIME)), machine.collect());
    }

    @Test
    @DisplayName("collecting the tray makes the machine IDLE again")
    void collectGoesIdle() {
        machine.select("B1");
        machine.insert(Coin.DOLLAR);

        machine.collect();

        assertEquals(Status.IDLE, machine.status());
        assertEquals(0, machine.balanceCents());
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
}
