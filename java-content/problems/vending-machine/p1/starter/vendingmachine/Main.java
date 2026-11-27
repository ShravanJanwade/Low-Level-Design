package vendingmachine;

import java.util.Map;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.service.VendingMachine;

/** Runs part 1: buy chips with change, cancel a cola, and watch a state refuse a button. */
public final class Main {
    public static void main(String[] args) {
        VendingMachine machine = new VendingMachine(
                Map.of("A1", new Product("Cola", 125), "A2", new Product("Chips", 65)));
        System.out.println("Status: " + machine.status());

        machine.select("A2");
        machine.insert(Coin.DOLLAR);
        System.out.println("Chips cost $0.65, a dollar goes in, and the machine is " + machine.status());
        show(machine.collect());

        machine.select("A1");
        machine.insert(Coin.QUARTER);
        machine.insert(Coin.QUARTER);
        System.out.println("Cola chosen, " + machine.balanceCents() + " cents in, then cancel");
        machine.cancel();
        show(machine.collect());

        try {
            machine.insert(Coin.DIME);
        } catch (ActionNotAllowedException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
        System.out.println("Status: " + machine.status());
    }

    private static void show(Pickup pickup) {
        System.out.println("Collected items " + pickup.items().stream().map(Product::name).toList()
                + " and coins " + pickup.coins());
    }
}
