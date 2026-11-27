package dailygrind.bar;

import java.util.LinkedHashMap;
import java.util.Map;

/** The till's quick buttons: the three drinks used most recently. The least recent drops out. */
public final class RecentDrinks extends LinkedHashMap<String, Long> {
    private static final int CAPACITY = 3;

    public RecentDrinks() {
        super(16, 0.75f, true); // true: iterate in access order, least recently used first
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<String, Long> eldest) {
        return size() > CAPACITY;
    }
}
