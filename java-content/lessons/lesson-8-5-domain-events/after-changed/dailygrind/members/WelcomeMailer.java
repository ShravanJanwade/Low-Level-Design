package dailygrind.members;

import java.util.ArrayList;
import java.util.List;

/** Sends each new member a welcome email. Here it records the emails instead of sending them. */
public final class WelcomeMailer {
    private final List<String> sent = new ArrayList<>();

    public void onMemberJoined(MemberJoined event) {
        sent.add("To " + event.email() + ": Welcome to Daily Grind, " + event.name() + ".");
    }

    public List<String> sent() {
        return List.copyOf(sent);
    }
}
