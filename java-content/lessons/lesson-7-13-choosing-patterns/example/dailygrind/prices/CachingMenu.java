package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** A proxy: the same interface and the same answers, but it decides when the real menu is asked. */
public final class CachingMenu implements Menu {
    private final Menu real;
    private final Map<String, Long> cache = new HashMap<>();

    public CachingMenu(Menu real) {
        this.real = Objects.requireNonNull(real, "real");
    }

    @Override
    public long priceCents(String drink) {
        return cache.computeIfAbsent(drink, real::priceCents);
    }
}
