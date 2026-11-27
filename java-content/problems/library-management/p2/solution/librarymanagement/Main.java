package librarymanagement;

import java.time.Instant;
import librarymanagement.exception.BookUnavailableException;
import librarymanagement.fine.CappedFine;
import librarymanagement.fine.FinePolicy;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Loan;
import librarymanagement.model.Member;
import librarymanagement.model.ReturnReceipt;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;
import librarymanagement.search.TitleContains;
import librarymanagement.service.Library;

/** Runs parts 1 and 2: a search, a loan, two reservations, a late return with a capped fine, and the hold. */
public final class Main {
    private static final long CENTS_PER_DAY = 25;
    private static final long FINE_CAP_CENTS = 500;

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
        FinePolicy fines = new CappedFine(new PerDayFine(CENTS_PER_DAY), FINE_CAP_CENTS);
        Library library = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), fines, clock);
        library.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        library.addBook(new Book("B2", "Java Concurrency in Practice", "Brian Goetz"));
        library.addBook(new Book("B3", "Refactoring", "Martin Fowler"));
        library.addMember(new Member("M1", "Ana"));
        library.addMember(new Member("M2", "Bo"));
        library.addMember(new Member("M3", "Cy"));

        System.out.println("Titles with \"java\": "
                + library.search(new TitleContains("java")).stream().map(Book::title).toList());
        Loan loan = library.borrow("M1", "B1");
        System.out.println("Ana borrows B1 on " + loan.borrowedOn() + ", due " + loan.dueOn());
        library.reserve("M2", "B1");
        library.reserve("M3", "B1");
        System.out.println("Bo, then Cy, reserve B1");

        clock.advanceDays(54);
        ReturnReceipt receipt = library.giveBack("B1");
        System.out.println("B1 comes back " + receipt.daysLate() + " days late: fine " + receipt.fineCents()
                + " cents, capped at " + FINE_CAP_CENTS);
        System.out.println("B1 is held for " + library.heldFor("B1").orElse("nobody"));
        try {
            library.borrow("M3", "B1");
        } catch (BookUnavailableException refused) {
            System.out.println("Cy is refused: " + refused.getMessage());
        }
        library.borrow("M2", "B1");
        System.out.println("Bo borrows B1; next in line: Cy");
    }
}
