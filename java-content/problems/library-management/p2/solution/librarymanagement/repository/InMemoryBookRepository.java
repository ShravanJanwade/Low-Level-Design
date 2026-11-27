package librarymanagement.repository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import librarymanagement.model.Book;

/** Books in a map, in the order they were first saved. Leave this file as it is. */
public final class InMemoryBookRepository implements BookRepository {
    private final Map<String, Book> books = new LinkedHashMap<>();

    @Override
    public void save(Book book) {
        Objects.requireNonNull(book, "book");
        books.put(book.id(), book);
    }

    @Override
    public Optional<Book> findById(String id) {
        return Optional.ofNullable(books.get(id));
    }

    @Override
    public List<Book> findAll() {
        return List.copyOf(books.values());
    }
}
