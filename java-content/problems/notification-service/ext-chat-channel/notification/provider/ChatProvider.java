package notification.provider;

import java.util.ArrayList;
import java.util.List;

/** A stand-in for a team chat service's client, with its own way of sending. It records what it was asked to post. */
public final class ChatProvider {
    private final List<String> posted = new ArrayList<>();

    public void postMessage(String handle, String markdown) {
        posted.add(handle + " | " + markdown);
    }

    /** Every message posted so far, as "handle | text", oldest first. */
    public List<String> posted() {
        return List.copyOf(posted);
    }
}
