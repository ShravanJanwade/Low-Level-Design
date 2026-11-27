package librarymanagement.notify;

import java.util.ArrayList;
import java.util.List;
import librarymanagement.model.Book;
import librarymanagement.model.Member;

/** A ready-made listener that pins each notice to a board, so the demo and tests can read what was sent. Leave this file as it is. */
public final class NoticeBoard implements BookReadyListener {
    private final List<String> notices = new ArrayList<>();

    @Override
    public void bookReady(Member member, Book book) {
        notices.add(member.name() + ": \"" + book.title() + "\" is waiting for you at the desk");
    }

    public List<String> notices() {
        return List.copyOf(notices);
    }
}
