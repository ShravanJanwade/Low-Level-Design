package librarymanagement.search;

import librarymanagement.model.Book;

/** Matches books whose title contains the given words, ignoring case. */
public final class TitleContains implements Specification<Book> {

    public TitleContains(String words) {
        throw new UnsupportedOperationException("Part 1: keep the words; refuse blank ones");
    }

    @Override
    public boolean isSatisfiedBy(Book book) {
        throw new UnsupportedOperationException("Part 1: check the title, ignoring case");
    }
}
