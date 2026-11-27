package dailygrind.screens;

import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

/** The screens that show each ready order: the kitchen, the pickup board, a welcome screen. */
public final class OrderScreens {
    private final List<Consumer<String>> screens = new CopyOnWriteArrayList<>();

    /** Adds a screen; it sees every order announced from now on. */
    public void subscribe(Consumer<String> screen) {
        screens.add(Objects.requireNonNull(screen, "screen"));
    }

    /** Removes a screen, even while an announcement is running. */
    public void unsubscribe(Consumer<String> screen) {
        screens.remove(screen);
    }

    /** Shows the order on every screen that was subscribed when the announcement began. */
    public void announce(String order) {
        for (Consumer<String> screen : screens) {
            screen.accept(order);
        }
    }
}
