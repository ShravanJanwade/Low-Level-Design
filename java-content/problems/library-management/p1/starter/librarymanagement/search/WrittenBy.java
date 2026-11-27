package librarymanagement.search;

import librarymanagement.model.Book;

/** Matches books by one author, ignoring case. */
public final class WrittenBy implements Specification<Book> {

    public WrittenBy(String author) {
        throw new UnsupportedOperationException("Part 1: keep the author; refuse a blank name");
    }

    @Override
    public boolean isSatisfiedBy(Book book) {
        throw new UnsupportedOperationException("Part 1: compare the author, ignoring case");
    }
}
