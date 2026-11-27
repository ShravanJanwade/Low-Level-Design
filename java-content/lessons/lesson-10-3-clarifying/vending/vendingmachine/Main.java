package vendingmachine;

import java.util.List;

/** The core flow from the clarified requirements: pay with coins, get the product and the change. */
public final class Main {
    public static void main(String[] args) {
        VendingMachine machine = new VendingMachine(List.of(new Product("A1", "water", 125), new Product("B2", "chips", 95)));

        machine.insert(Coin.DOLLAR);
        machine.insert(Coin.QUARTER);
        buy(machine, "A1");

        machine.insert(Coin.DOLLAR);
        buy(machine, "B2");

        machine.insert(Coin.QUARTER);
        buy(machine, "B2");
        machine.insert(Coin.DOLLAR);
        buy(machine, "B2");
    }

    private static void buy(VendingMachine machine, String code) {
        try {
            Sale sale = machine.select(code);
            System.out.println(code + " " + sale.product().name() + ", change: " + sale.change());
        } catch (NotEnoughMoneyException e) {
            System.out.println(code + " refused: " + e.getMessage());
        }
    }
}
