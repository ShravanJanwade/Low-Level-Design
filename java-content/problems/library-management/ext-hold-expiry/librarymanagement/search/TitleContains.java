package librarymanagement.search;

import java.util.Locale;
import java.util.Objects;
import librarymanagement.model.Book;

/** Matches books whose title contains the given words, ignoring case. */
public final class TitleContains implements Specification<Book> {
    private final String words;

    public TitleContains(String words) {
        Objects.requireNonNull(words, "words");
        if (words.isBlank()) {
            throw new IllegalArgumentException("Search for at least one letter");
        }
        this.words = words.toLowerCase(Locale.ROOT);
    }

    @Override
    public boolean isSatisfiedBy(Book book) {
        return book.title().toLowerCase(Locale.ROOT).contains(words);
    }
}
