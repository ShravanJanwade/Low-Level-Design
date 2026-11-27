package dailygrind.members;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Signs up loyalty members and announces each one. */
public final class MembershipService {
    private final Map<String, String> memberIdByEmail = new HashMap<>();
    private final EventBus events;

    public MembershipService(EventBus events) {
        this.events = Objects.requireNonNull(events, "events");
        events.subscribe(MemberJoined.class, new WelcomeMailer()::onMemberJoined);
    }

    public String join(String name, String email) {
        String memberId = "M" + (memberIdByEmail.size() + 1);
        events.publish(new MemberJoined(memberId, name, email));
        if (memberIdByEmail.containsKey(email)) {
            throw new IllegalArgumentException(email + " is already a member");
        }
        memberIdByEmail.put(email, memberId);
        new RewardsWallet().onMemberJoined(new MemberJoined(memberId, name, email));
        return memberId;
    }
}
