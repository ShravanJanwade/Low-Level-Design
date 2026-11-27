package library;

import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** The service a driver calls: it owns the copies and the open loans, and registers members. */
public final class Library {
    private static final int LOAN_DAYS = 14;
    private static final int MAX_LOANS = 3;

    private final List<BookCopy> copies = new ArrayList<>();
    private final Map<String, Member> members = new HashMap<>();
    private final Map<Integer, Loan> openLoans = new LinkedHashMap<>();
    private final Clock clock;

    public Library(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public BookCopy addCopy(Book book) {
        BookCopy copy = new BookCopy(copies.size() + 1, book);
        copies.add(copy);
        return copy;
    }

    public void register(Member member) {
        members.put(member.id(), member);
    }

    public Loan borrow(String memberId, String isbn) {
        Member member = Optional.ofNullable(members.get(memberId))
                .orElseThrow(() -> new IllegalArgumentException("unknown member " + memberId));
        if (loansOf(member) >= MAX_LOANS) {
            throw new BorrowRefusedException(member.name() + " already has " + MAX_LOANS + " loans");
        }
        BookCopy copy = freeCopyOf(isbn)
                .orElseThrow(() -> new BorrowRefusedException("no free copy of " + titleOf(isbn)));
        Loan loan = new Loan(member, copy, LocalDate.now(clock).plusDays(LOAN_DAYS));
        openLoans.put(copy.id(), loan);
        return loan;
    }

    public void returnCopy(int copyId) {
        if (openLoans.remove(copyId) == null) {
            throw new IllegalArgumentException("copy " + copyId + " is not on loan");
        }
    }

    private long loansOf(Member member) {
        return openLoans.values().stream().filter(loan -> loan.member() == member).count();
    }

    private Optional<BookCopy> freeCopyOf(String isbn) {
        return copies.stream()
                .filter(copy -> copy.book().isbn().equals(isbn))
                .filter(copy -> !openLoans.containsKey(copy.id()))
                .findFirst();
    }

    private String titleOf(String isbn) {
        return copies.stream().map(BookCopy::book).filter(book -> book.isbn().equals(isbn)).map(Book::title).findFirst().orElse(isbn);
    }
}
