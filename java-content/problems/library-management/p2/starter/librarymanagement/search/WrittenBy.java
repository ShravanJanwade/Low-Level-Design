package librarymanagement.search;

import java.util.Objects;
import librarymanagement.model.Book;

/** Matches books by one author, ignoring case. */
public final class WrittenBy implements Specification<Book> {
    private final String author;

    public WrittenBy(String author) {
        Objects.requireNonNull(author, "author");
        if (author.isBlank()) {
            throw new IllegalArgumentException("An author needs a name");
        }
        this.author = author;
    }

    @Override
    public boolean isSatisfiedBy(Book book) {
        return book.author().equalsIgnoreCase(author);
    }
}
