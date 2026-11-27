package librarymanagement.notify;

import librarymanagement.model.Book;
import librarymanagement.model.Member;

/** Hears when a reserved book is back and held for the member who reserved it. Leave this file as it is. */
@FunctionalInterface
public interface BookReadyListener {
    void bookReady(Member member, Book book);
}
