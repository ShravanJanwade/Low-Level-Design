package library;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

/** Part 1's core flow: add copies, register members, borrow and return. */
public final class Main {
    private static final String HARBOR = "isbn-101";

    public static void main(String[] args) {
        Library library = new Library(Clock.fixed(Instant.parse("2026-03-01T10:00:00Z"), ZoneOffset.UTC));
        Book harbor = new Book(HARBOR, "The Quiet Harbor", "L. Moreno");
        library.addCopy(harbor);
        library.addCopy(harbor);
        library.register(new Member("m1", "Ana"));
        library.register(new Member("m2", "Ben"));
        library.register(new Member("m3", "Cy"));

        borrow(library, "m1");
        borrow(library, "m2");
        borrow(library, "m3");
        library.returnCopy(1);
        System.out.println("Copy 1 is back");
        borrow(library, "m3");
    }

    private static void borrow(Library library, String memberId) {
        try {
            Loan loan = library.borrow(memberId, HARBOR);
            System.out.println(loan.member().name() + " borrowed copy " + loan.copy().id() + ", due " + loan.due());
        } catch (BorrowRefusedException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }
}
