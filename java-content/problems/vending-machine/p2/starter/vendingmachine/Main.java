package vendingmachine;

import java.util.List;
import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.exception.SoldOutException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.service.VendingMachine;

/** Runs part 2: each sale takes stock, an empty slot is sold out, and the last sale empties the machine. */
public final class Main {
    public static void main(String[] args) {
        VendingMachine machine = new VendingMachine(List.of(
                new Slot("A1", new Product("Cola", 125), 1),
                new Slot("A2", new Product("Chips", 65), 1),
                new Slot("B1", new Product("Water", 100), 0)));
        System.out.println("Stock: A1 " + machine.stockOf("A1") + ", A2 " + machine.stockOf("A2")
                + ", B1 " + machine.stockOf("B1"));

        try {
            machine.select("B1");
        } catch (SoldOutException soldOut) {
            System.out.println("Refused: " + soldOut.getMessage());
        }
        buy(machine, "A2", Coin.DOLLAR);
        buy(machine, "A1", Coin.DOLLAR, Coin.QUARTER);
        System.out.println("Status: " + machine.status());
        try {
            machine.insert(Coin.QUARTER);
        } catch (ActionNotAllowedException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    private static void buy(VendingMachine machine, String code, Coin... coins) {
        machine.select(code);
        for (Coin coin : coins) {
            machine.insert(coin);
        }
        Pickup pickup = machine.collect();
        System.out.println("Bought " + pickup.items().stream().map(Product::name).toList() + " from " + code
                + " with change " + pickup.coins() + ", " + machine.stockOf(code) + " left");
    }
}
