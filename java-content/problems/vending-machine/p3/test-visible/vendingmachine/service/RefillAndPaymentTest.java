package vendingmachine.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.exception.PaymentDeclinedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;
import vendingmachine.strategy.PrepaidCard;

@DisplayName("VendingMachine, refill mode and payment methods")
class RefillAndPaymentTest {
    private static final Product COLA = new Product("Cola", 125);
    private static final Product CHIPS = new Product("Chips", 65);

    private final VendingMachine machine = new VendingMachine(List.of(new Slot("A1", COLA, 2), new Slot("A2", CHIPS, 0)));

    @Test
    @DisplayName("a prepaid card pays the exact price, and the tray holds no change")
    void prepaidCardPays() {
        PrepaidCard card = new PrepaidCard("CARD-7", 500);
        machine.select("A1");

        machine.pay(card);

        assertEquals(new Pickup(List.of(COLA), List.of()), machine.collect());
        assertEquals(375, card.balanceCents());
        assertEquals(1, machine.stockOf("A1"));
    }

    @Test
    @DisplayName("a declined card leaves the machine waiting for payment")
    void declinedCard() {
        machine.select("A1");

        assertThrows(PaymentDeclinedException.class, () -> machine.pay(new PrepaidCard("CARD-0", 100)));
        assertEquals(Status.SELECTED, machine.status());
        assertEquals(2, machine.stockOf("A1"));
    }

    @Test
    @DisplayName("paying another way after inserting coins is refused")
    void noCardAfterCoins() {
        machine.select("A1");
        machine.insert(Coin.QUARTER);

        assertThrows(ActionNotAllowedException.class, () -> machine.pay(new PrepaidCard("CARD-7", 500)));
        assertEquals(25, machine.balanceCents());
    }

    @Test
    @DisplayName("the machine charges whatever payment method it is given, for the product's price")
    void anyPaymentMethod() {
        List<Long> charged = new ArrayList<>();
        machine.select("A1");

        machine.pay(charged::add);

        assertEquals(List.of(125L), charged);
        assertEquals(Status.DISPENSED, machine.status());
    }

    @Test
    @DisplayName("refill mode turns customers away until the operator finishes")
    void refillTurnsCustomersAway() {
        machine.startRefill();

        assertEquals(Status.REFILL, machine.status());
        assertThrows(ActionNotAllowedException.class, () -> machine.select("A1"));
        machine.finishRefill();
        assertEquals(Status.IDLE, machine.status());
    }

    @Test
    @DisplayName("restocking a SOLD_OUT machine and finishing the refill makes it IDLE")
    void refillASoldOutMachine() {
        VendingMachine empty = new VendingMachine(List.of(new Slot("A2", CHIPS, 0)));
        empty.startRefill();

        empty.restock("A2", 4);
        empty.finishRefill();

        assertEquals(Status.IDLE, empty.status());
        assertEquals(4, empty.stockOf("A2"));
    }
}
