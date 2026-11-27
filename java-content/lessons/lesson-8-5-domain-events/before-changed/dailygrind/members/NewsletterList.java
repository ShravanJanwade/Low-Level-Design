package dailygrind.members;

import java.util.ArrayList;
import java.util.List;

/** The marketing newsletter's mailing list. */
public final class NewsletterList {
    private final List<String> emails = new ArrayList<>();

    public void add(String email) {
        emails.add(email);
    }

    public List<String> emails() {
        return List.copyOf(emails);
    }
}
