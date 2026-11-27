package dailygrind.members;

import java.util.ArrayList;
import java.util.List;

/** The marketing newsletter's mailing list. */
public final class NewsletterList {
    private final List<String> emails = new ArrayList<>();

    public void onMemberJoined(MemberJoined event) {
        emails.add(event.email());
    }

    public List<String> emails() {
        return List.copyOf(emails);
    }
}
