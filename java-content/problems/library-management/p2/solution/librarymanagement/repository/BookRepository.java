package librarymanagement.repository;

import java.util.List;
import java.util.Optional;
import librarymanagement.model.Book;

/** Where the library keeps its books. Today it is a map in memory; a database could take its place. Leave this file as it is. */
public interface BookRepository {
    /** Stores the book, replacing any book with the same id. */
    void save(Book book);

    Optional<Book> findById(String id);

    /** Every book, in the order they were first saved. */
    List<Book> findAll();
}
