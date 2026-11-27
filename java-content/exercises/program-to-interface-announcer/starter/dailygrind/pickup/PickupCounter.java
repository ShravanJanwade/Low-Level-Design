package dailygrind.pickup;

import java.util.ArrayList;

/** Tells customers their drink is ready, over the loudspeaker, and remembers what it called. */
public class PickupCounter {
    private final Loudspeaker speaker;
    private final ArrayList<String> history = new ArrayList<>();

    public PickupCounter(Loudspeaker speaker) {
        this.speaker = speaker;
    }

    public void orderReady(String customer, String drink) {
        String message = customer + ", your " + drink + " is ready";
        speaker.announce(message);
        history.add(message);
    }

    public ArrayList<String> history() {
        return history;
    }
}
