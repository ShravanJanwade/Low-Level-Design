package vendingmachine.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.exception.PaymentDeclinedException;
import vendingmachine.exception.UnknownProductException;
import vendingmachine.model.Coin;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;
import vendingmachine.strategy.PrepaidCard;

@DisplayName("VendingMachine, refill mode and payment methods, hidden cases")
class RefillAndPaymentHiddenTest {
    private static final Product COLA = new Product("Cola", 125);
    private static final Product CHIPS = new Product("Chips", 65);

    private final VendingMachine machine = new VendingMachine(List.of(new Slot("A1", COLA, 1), new Slot("A2", CHIPS, 0)));

    @Test
    @DisplayName("a refill cannot start while a customer is paying")
    void noRefillMidPurchase() {
        machine.select("A1");

        assertThrows(ActionNotAllowedException.class, machine::startRefill);
        assertEquals(Status.SELECTED, machine.status());
    }

    @Test
    @DisplayName("a refill cannot start while the tray is full")
    void noRefillBeforeCollecting() {
        machine.select("A1");
        machine.insert(Coin.DOLLAR);
        machine.insert(Coin.QUARTER);

        assertThrows(ActionNotAllowedException.class, machine::startRefill);
    }

    @Test
    @DisplayName("starting a refill twice is refused")
    void refillTwice() {
        machine.startRefill();

        assertThrows(ActionNotAllowedException.class, machine::startRefill);
    }

    @Test
    @DisplayName("restocking outside refill mode is refused")
    void restockNeedsRefillMode() {
        assertThrows(ActionNotAllowedException.class, () -> machine.restock("A2", 3));
        assertEquals(0, machine.stockOf("A2"));
    }

    @Test
    @DisplayName("restocking fewer than one item is rejected")
    void restockAtLeastOne() {
        machine.startRefill();

        assertThrows(IllegalArgumentException.class, () -> machine.restock("A2", 0));
    }

    @Test
    @DisplayName("restocking an unknown slot throws UnknownProductException")
    void restockUnknownSlot() {
        machine.startRefill();

        assertThrows(UnknownProductException.class, () -> machine.restock("Z9", 3));
    }

    @Test
    @DisplayName("finishing a refill with every slot still empty is refused")
    void finishNeedsStock() {
        VendingMachine empty = new VendingMachine(List.of(new Slot("A2", CHIPS, 0)));
        empty.startRefill();

        assertThrows(ActionNotAllowedException.class, empty::finishRefill);
        assertEquals(Status.REFILL, empty.status());
    }

    @Test
    @DisplayName("finishing a refill outside refill mode is refused")
    void finishNeedsRefillMode() {
        assertThrows(ActionNotAllowedException.class, machine::finishRefill);
    }

    @Test
    @DisplayName("a card pays only while a product is chosen")
    void payNeedsAChoice() {
        assertThrows(ActionNotAllowedException.class, () -> machine.pay(new PrepaidCard("CARD-7", 500)));
    }

    @Test
    @DisplayName("a card purchase of the last item sells the machine out once collected")
    void cardSellsOut() {
        machine.select("A1");
        machine.pay(new PrepaidCard("CARD-7", 500));
        machine.collect();

        assertEquals(Status.SOLD_OUT, machine.status());
    }

    @Test
    @DisplayName("a prepaid card declines a price above its balance and keeps its balance")
    void cardKeepsBalanceWhenDeclined() {
        PrepaidCard card = new PrepaidCard("CARD-1", 100);

        assertThrows(PaymentDeclinedException.class, () -> card.charge(125));
        assertEquals(100, card.balanceCents());
    }

    @Test
    @DisplayName("a prepaid card cannot start with a negative balance")
    void cardNeedsABalance() {
        assertThrows(IllegalArgumentException.class, () -> new PrepaidCard("CARD-1", -1));
    }
}
