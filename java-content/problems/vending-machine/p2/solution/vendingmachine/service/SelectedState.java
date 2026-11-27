package vendingmachine.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Status;

/** A product is chosen, and the machine takes coins until the price is covered. */
final class SelectedState implements VendingState {
    private static final List<Coin> LARGEST_FIRST =
            Arrays.stream(Coin.values()).sorted(Comparator.comparingLong(Coin::cents).reversed()).toList();

    private final VendingMachine machine;
    private final String code;
    private final Product product;
    private final List<Coin> inserted = new ArrayList<>();

    SelectedState(VendingMachine machine, String code, Product product) {
        this.machine = machine;
        this.code = code;
        this.product = product;
    }

    @Override
    public Status status() {
        return Status.SELECTED;
    }

    @Override
    public long balanceCents() {
        return inserted.stream().mapToLong(Coin::cents).sum();
    }

    @Override
    public void insert(Coin coin) {
        inserted.add(coin);
        long paid = balanceCents();
        if (paid >= product.priceCents()) {
            machine.takeOne(code);
            List<Coin> change = changeFor(paid - product.priceCents());
            machine.moveTo(new DispensedState(machine, new Pickup(List.of(product), change)));
        }
    }

    @Override
    public void cancel() {
        machine.moveTo(new DispensedState(machine, new Pickup(List.of(), inserted)));
    }

    /** The fewest coins that add up to the amount, largest first. */
    static List<Coin> changeFor(long cents) {
        List<Coin> change = new ArrayList<>();
        long left = cents;
        for (Coin coin : LARGEST_FIRST) {
            while (left >= coin.cents()) {
                change.add(coin);
                left -= coin.cents();
            }
        }
        return change;
    }
}
