package vendingmachine;

import java.util.List;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.exception.PaymentDeclinedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.service.VendingMachine;
import vendingmachine.strategy.PrepaidCard;
import vendingmachine.strategy.TeamBudget;

/** Runs every part, plus a team budget: a new payment method that needed no change to the machine. */
public final class Main {
    public static void main(String[] args) {
        VendingMachine machine = new VendingMachine(List.of(
                new Slot("A1", new Product("Cola", 125), 1), new Slot("A2", new Product("Chips", 65), 1)));
        System.out.println("A1 Cola $1.25 x1, A2 Chips $0.65 x1, status " + machine.status());

        machine.select("A2");
        machine.insert(Coin.DOLLAR);
        show("A dollar for chips", machine.collect());

        PrepaidCard card = new PrepaidCard("CARD-7", 500);
        machine.select("A1");
        machine.pay(card);
        show("CARD-7 pays for cola", machine.collect());
        System.out.println("CARD-7 has " + card.balanceCents() + " cents left; status " + machine.status());

        machine.startRefill();
        try {
            machine.select("A1");
        } catch (ActionNotAllowedException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
        machine.restock("A1", 5);
        machine.restock("A2", 3);
        machine.finishRefill();
        System.out.println("Refilled A1 to " + machine.stockOf("A1") + " and A2 to " + machine.stockOf("A2")
                + "; status " + machine.status());

        TeamBudget design = new TeamBudget("Design", 1_000);
        machine.select("A2");
        machine.pay(design);
        show("Design's team budget pays for chips", machine.collect());
        System.out.println("Design has " + design.remainingCents() + " cents left; charges " + design.charges());

        machine.select("A1");
        try {
            machine.pay(new PrepaidCard("CARD-0", 100));
        } catch (PaymentDeclinedException declined) {
            System.out.println("Declined: " + declined.getMessage() + "; status " + machine.status());
        }
        machine.cancel();
        show("Cancel", machine.collect());
    }

    private static void show(String what, Pickup pickup) {
        System.out.println(what + ": items " + pickup.items().stream().map(Product::name).toList()
                + ", coins " + pickup.coins());
    }
}
