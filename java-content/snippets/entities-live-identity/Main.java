import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    /** A title: a value, equal to any other Book with the same fields. */
    record Book(String isbn, String title) {}

    /** A copy on the shelf: an entity, so two copies are different objects even with the same data. */
    static final class BookCopy {
        private final int id;
        private final Book book;

        BookCopy(int id, Book book) {
            this.id = id;
            this.book = book;
        }
    }

    public static void main(String[] args) {
        Book a = new Book("isbn-101", "The Quiet Harbor");
        Book b = new Book("isbn-101", "The Quiet Harbor");
        BookCopy first = new BookCopy(1, a);
        BookCopy second = new BookCopy(1, a);

        System.out.println(a.equals(b));
        System.out.println(a == b);
        System.out.println(first.equals(second));
        System.out.println(first.book == second.book);
        Set<Book> titles = new HashSet<>(List.of(a, b));
        System.out.println(titles.size());
    }
}
