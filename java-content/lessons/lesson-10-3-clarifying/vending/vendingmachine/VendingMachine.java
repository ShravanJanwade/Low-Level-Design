package vendingmachine;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** Sells one product at a time for coins and returns the change. Serves one customer at a time. */
public final class VendingMachine {
    /** Largest coin first, for giving change. Assumed: the machine never runs out of coins. */
    private static final Coin[] CHANGE_ORDER = {Coin.DOLLAR, Coin.QUARTER, Coin.DIME, Coin.NICKEL};

    private final Map<String, Product> products = new HashMap<>();
    private long insertedCents;

    public VendingMachine(List<Product> catalog) {
        for (Product product : catalog) {
            products.put(product.code(), product);
        }
    }

    public void insert(Coin coin) {
        insertedCents += Objects.requireNonNull(coin, "coin").cents();
    }

    public Sale select(String code) {
        Product product = products.get(Objects.requireNonNull(code, "code"));
        if (product == null) {
            throw new IllegalArgumentException("no product in slot " + code);
        }
        if (insertedCents < product.priceCents()) {
            throw new NotEnoughMoneyException(product.priceCents() - insertedCents);
        }
        List<Coin> change = changeFor(insertedCents - product.priceCents());
        insertedCents = 0;
        return new Sale(product, change);
    }

    private static List<Coin> changeFor(long cents) {
        List<Coin> coins = new ArrayList<>();
        long left = cents;
        for (Coin coin : CHANGE_ORDER) {
            while (left >= coin.cents()) {
                coins.add(coin);
                left -= coin.cents();
            }
        }
        return coins;
    }
}
