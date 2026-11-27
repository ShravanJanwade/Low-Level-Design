package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** Keeps the market stall's orders in memory, because the stall has no network. */
public class MemoryOrderStore {
    private final List<String> ids = new ArrayList<>();
    private final List<Long> pricesCents = new ArrayList<>();

    public void add(String id, long priceCents) {
        ids.add(id);
        pricesCents.add(priceCents);
    }

    public int count() {
        return ids.size();
    }

    public List<Long> pricesCents() {
        return List.copyOf(pricesCents);
    }
}
