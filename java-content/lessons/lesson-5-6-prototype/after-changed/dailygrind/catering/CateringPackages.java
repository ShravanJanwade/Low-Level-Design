package dailygrind.catering;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** The café's ready-made catering packages: prototypes that are copied for each new event. */
public final class CateringPackages {
    private final Map<String, CateringOrder> prototypes = new HashMap<>();

    public void add(CateringOrder prototype) {
        prototypes.put(prototype.title(), new CateringOrder(prototype));
    }

    public CateringOrder copyOf(String title) {
        CateringOrder prototype = prototypes.get(Objects.requireNonNull(title, "title"));
        if (prototype == null) {
            throw new IllegalArgumentException("no package called " + title);
        }
        return new CateringOrder(prototype);
    }
}
