package vendingmachine;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Part 1 of a vending machine: select, pay, dispense and return change. */
public class VendingMachine {
    private static VendingMachine instance;

    private final Map<String, Long> pricesCents = new HashMap<>();
    private final List<VendingListener> listeners = new ArrayList<>();
    private final CoinHandler coinHandler = CoinHandlerFactory.create("standard");
    private long insertedCents;

    private VendingMachine() {
    }

    public static VendingMachine getInstance() {
        if (instance == null) {
            instance = new VendingMachine();
        }
        return instance;
    }

    public void addProduct(String code, long priceCents) {
        pricesCents.put(code, priceCents);
    }

    public void insert(long coinCents) {
        insertedCents += coinHandler.accept(coinCents);
    }

    /** Dispenses the product and returns the change in cents. */
    public long select(String code) {
        Long price = pricesCents.get(code);
        if (price == null) {
            throw new IllegalArgumentException("Unknown product " + code);
        }
        if (insertedCents < price) {
            throw new IllegalStateException("Insert " + (price - insertedCents) + " more cents");
        }
        long change = insertedCents - price;
        insertedCents = 0;
        listeners.forEach(listener -> listener.dispensed(code));
        return change;
    }
}
