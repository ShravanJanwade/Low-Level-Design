package dailygrind.pickup;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Objects;

/** The quiet room's screen: it shows the three latest messages instead of calling them out. */
public final class DisplayBoard implements Announcer {
    private static final int LINES = 3;
    private final Deque<String> lines = new ArrayDeque<>();

    @Override
    public void announce(String message) {
        lines.addLast(Objects.requireNonNull(message, "message"));
        if (lines.size() > LINES) {
            lines.removeFirst();
        }
    }

    public List<String> showing() {
        return List.copyOf(lines);
    }
}
