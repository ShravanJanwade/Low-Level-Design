package dailygrind.members;

import java.util.ArrayList;
import java.util.List;

/** Sends each new member a welcome email. Here it records the emails instead of sending them. */
public final class WelcomeMailer {
    private final List<String> sent = new ArrayList<>();

    public void sendWelcome(String name, String email) {
        sent.add("To " + email + ": Welcome to Daily Grind, " + name + ".");
    }

    public List<String> sent() {
        return List.copyOf(sent);
    }
}
