package library;

import java.util.Objects;

/** A title in the catalog. Every copy on the shelf points at one Book. */
public record Book(String isbn, String title, String author) {
    public Book {
        Objects.requireNonNull(isbn, "isbn");
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(author, "author");
    }
}
