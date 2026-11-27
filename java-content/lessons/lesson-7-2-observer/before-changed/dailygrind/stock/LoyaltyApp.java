package dailygrind.stock;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** The loyalty app: hides drinks whose ingredient has run out. */
public final class LoyaltyApp {
    private final Set<String> hidden = new TreeSet<>();

    public void hide(String ingredient) {
        hidden.add(ingredient);
    }

    public void show(String ingredient) {
        hidden.remove(ingredient);
    }

    public List<String> hidden() {
        return List.copyOf(hidden);
    }
}
