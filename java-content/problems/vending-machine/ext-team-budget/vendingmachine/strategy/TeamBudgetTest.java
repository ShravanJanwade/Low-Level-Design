package vendingmachine.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.exception.PaymentDeclinedException;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;
import vendingmachine.service.VendingMachine;

@DisplayName("TeamBudget")
class TeamBudgetTest {
    private final VendingMachine machine =
            new VendingMachine(List.of(new Slot("A1", new Product("Cola", 125), 3)));

    @Test
    @DisplayName("a team budget pays for a product and records the charge")
    void paysAndRecords() {
        TeamBudget design = new TeamBudget("Design", 300);
        machine.select("A1");

        machine.pay(design);

        assertEquals(Status.DISPENSED, machine.status());
        assertEquals(175, design.remainingCents());
        assertEquals(List.of(125L), design.charges());
    }

    @Test
    @DisplayName("a spent budget is declined, and the machine keeps waiting")
    void declinesWhenSpent() {
        TeamBudget design = new TeamBudget("Design", 100);
        machine.select("A1");

        assertThrows(PaymentDeclinedException.class, () -> machine.pay(design));
        assertEquals(Status.SELECTED, machine.status());
        assertEquals(List.of(), design.charges());
    }
}
