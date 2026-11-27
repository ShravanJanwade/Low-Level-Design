package library;

import java.util.Objects;

/** One physical copy of a book, numbered by the library that owns it. */
public final class BookCopy {
    private final int id;
    private final Book book;

    BookCopy(int id, Book book) {
        this.id = id;
        this.book = Objects.requireNonNull(book, "book");
    }

    public int id() {
        return id;
    }

    public Book book() {
        return book;
    }
}
