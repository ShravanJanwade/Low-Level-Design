package dailygrind.catering;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** The café's ready-made catering packages, copied for each new event. */
public final class CateringPackages {
    private final Map<String, CateringOrder> packages = new HashMap<>();

    public void add(CateringOrder prototype) {
        packages.put(prototype.title(), prototype);
    }

    public CateringOrder copyOf(String title) {
        CateringOrder prototype = packages.get(Objects.requireNonNull(title, "title"));
        if (prototype == null) {
            throw new IllegalArgumentException("no package called " + title);
        }
        CateringOrder copy =
                new CateringOrder(prototype.title(), prototype.headcount(), prototype.lines());
        prototype.notes().forEach(copy::addNote);
        return copy;
    }
}
