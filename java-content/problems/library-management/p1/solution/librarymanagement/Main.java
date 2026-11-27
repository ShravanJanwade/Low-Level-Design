package librarymanagement;

import java.time.Instant;
import librarymanagement.exception.BookUnavailableException;
import librarymanagement.model.Book;
import librarymanagement.model.Loan;
import librarymanagement.model.Member;
import librarymanagement.model.ReturnReceipt;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;
import librarymanagement.search.Specification;
import librarymanagement.search.TitleContains;
import librarymanagement.search.WrittenBy;
import librarymanagement.service.Library;

/** Runs part 1: a small catalog, a search, a loan, a refused loan, and a late return with its fine. */
public final class Main {

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
        Library library = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), clock);
        library.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        library.addBook(new Book("B2", "Java Concurrency in Practice", "Brian Goetz"));
        library.addBook(new Book("B3", "Refactoring", "Martin Fowler"));
        library.addMember(new Member("M1", "Ana"));
        library.addMember(new Member("M2", "Bo"));

        System.out.println("Titles with \"java\": " + titles(library, new TitleContains("java")));
        System.out.println("Java books by Goetz: " + titles(library, new TitleContains("java").and(new WrittenBy("Brian Goetz"))));

        Loan loan = library.borrow("M1", "B1");
        System.out.println("Ana borrows B1 on " + loan.borrowedOn() + ", due " + loan.dueOn());
        try {
            library.borrow("M2", "B1");
        } catch (BookUnavailableException refused) {
            System.out.println("Bo is refused: " + refused.getMessage());
        }

        clock.advanceDays(17);
        ReturnReceipt receipt = library.giveBack("B1");
        System.out.println("B1 comes back on " + receipt.returnedOn() + ", " + receipt.daysLate()
                + " days late: fine " + receipt.fineCents() + " cents");
        System.out.println("B1 on the shelf again: " + library.isAvailable("B1"));
    }

    private static String titles(Library library, Specification<Book> specification) {
        return library.search(specification).stream().map(Book::title).toList().toString();
    }
}
