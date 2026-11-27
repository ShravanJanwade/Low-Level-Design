package librarymanagement.notify;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import librarymanagement.model.Book;
import librarymanagement.model.Member;

/** Writes an email to each member whose reserved book is ready. It keeps the emails in an outbox instead of sending them. */
public final class EmailNotifier implements BookReadyListener {
    private final Map<String, String> emailByMemberId;
    private final List<String> outbox = new ArrayList<>();

    public EmailNotifier(Map<String, String> emailByMemberId) {
        this.emailByMemberId = Map.copyOf(Objects.requireNonNull(emailByMemberId, "emailByMemberId"));
    }

    @Override
    public void bookReady(Member member, Book book) {
        String address = emailByMemberId.get(member.id());
        if (address == null) {
            return; // this member has no email on file, so the notice board is enough
        }
        outbox.add("To: " + address + " | Subject: " + book.title() + " is ready | Hi " + member.name()
                + ", your reserved book is waiting at the desk.");
    }

    public List<String> outbox() {
        return List.copyOf(outbox);
    }
}
