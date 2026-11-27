package dailygrind.pickup;

import java.util.ArrayList;
import java.util.List;

/** The main room's loudspeaker: it calls each message out loud, simulated by keeping what it played. */
public class Loudspeaker {
    private final List<String> played = new ArrayList<>();

    public void announce(String message) {
        played.add("LOUDSPEAKER: " + message);
    }

    public List<String> played() {
        return List.copyOf(played);
    }
}
