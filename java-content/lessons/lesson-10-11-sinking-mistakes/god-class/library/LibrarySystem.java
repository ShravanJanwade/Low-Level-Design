package library;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Runs the whole library: the catalog, searching, lending, fines and overdue emails. */
public class LibrarySystem {
    private final Map<String, Book> books = new HashMap<>();
    private final Map<String, LocalDate> dueDates = new HashMap<>();

    public void addBook(String isbn, String title) {
        Book book = new Book();
        book.setIsbn(isbn);
        book.setTitle(title);
        books.put(isbn, book);
    }

    public List<Book> searchByTitle(String text) {
        List<Book> found = new ArrayList<>();
        for (Book book : books.values()) {
            if (book.getTitle().toLowerCase().contains(text.toLowerCase())) {
                found.add(book);
            }
        }
        return found;
    }

    public void borrow(String isbn, String memberId, LocalDate today) {
        Book book = books.get(isbn);
        if (book.isAvailable()) {
            book.setAvailable(false);
            book.setBorrowedBy(memberId);
            dueDates.put(isbn, today.plusDays(14));
        }
    }

    public long giveBack(String isbn, LocalDate today) {
        Book book = books.get(isbn);
        book.setAvailable(true);
        book.setBorrowedBy(null);
        long daysLate = ChronoUnit.DAYS.between(dueDates.remove(isbn), today);
        return daysLate > 0 ? daysLate * 25 : 0;
    }

    public String overdueEmail(String isbn, String memberEmail) {
        Book book = books.get(isbn);
        return "To: " + memberEmail + "\nYour copy of " + book.getTitle() + " was due on " + dueDates.get(isbn) + ".";
    }
}
