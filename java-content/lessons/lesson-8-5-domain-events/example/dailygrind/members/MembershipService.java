package dailygrind.members;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Signs up loyalty members and announces each one. It knows nothing about who reacts. */
public final class MembershipService {
    private final Map<String, String> memberIdByEmail = new HashMap<>();
    private final EventBus events;

    public MembershipService(EventBus events) {
        this.events = Objects.requireNonNull(events, "events");
    }

    /** Saves the new member, then publishes MemberJoined. Returns an id such as M1. */
    public String join(String name, String email) {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(email, "email");
        if (memberIdByEmail.containsKey(email)) {
            throw new IllegalArgumentException(email + " is already a member");
        }
        String memberId = "M" + (memberIdByEmail.size() + 1);
        memberIdByEmail.put(email, memberId);
        events.publish(new MemberJoined(memberId, name, email));
        return memberId;
    }
}
