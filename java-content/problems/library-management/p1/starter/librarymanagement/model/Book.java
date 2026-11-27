package librarymanagement.model;

import java.util.Objects;

/** One copy of a book on the shelves: its own id, plus the title and author it shares with other copies. Leave this file as it is. */
public record Book(String id, String title, String author) {
    public Book {
        requireText(id, "id");
        requireText(title, "title");
        requireText(author, "author");
    }

    private static void requireText(String value, String name) {
        Objects.requireNonNull(value, name);
        if (value.isBlank()) {
            throw new IllegalArgumentException("A book needs a " + name);
        }
    }
}
