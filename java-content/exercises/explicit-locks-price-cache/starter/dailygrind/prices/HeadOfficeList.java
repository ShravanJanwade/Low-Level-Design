package dailygrind.prices;

import java.util.Map;

/** A head office that answers from a fixed list, and counts how often it was asked. */
public final class HeadOfficeList implements HeadOffice {
    private final Map<String, Long> list;
    private int calls; // guarded by this

    public HeadOfficeList(Map<String, Long> list) {
        this.list = Map.copyOf(list);
    }

    @Override
    public synchronized long priceOf(String item) {
        calls++;
        Long cents = list.get(item);
        if (cents == null) {
            throw new IllegalArgumentException("Head office does not sell " + item);
        }
        return cents;
    }

    /** How many times head office has been asked so far. */
    public synchronized int calls() {
        return calls;
    }
}
