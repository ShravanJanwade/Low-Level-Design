package dailygrind.library;

import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/** The real library: 14-day loans, 3 books per member, 10 cents a day late. Leave it as it is. */
public final class StandardLibrary implements Library {
    private static final int LOAN_DAYS = 14;
    private static final int MAX_LOANS = 3;
    private static final long FINE_CENTS_PER_DAY = 10;

    private final Clock clock;
    private final Set<String> shelf;
    private final Map<String, Loan> loans = new HashMap<>();

    public StandardLibrary(Clock clock, Set<String> shelf) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.shelf = Set.copyOf(shelf);
    }

    @Override
    public LocalDate borrow(String member, String book) {
        if (!shelf.contains(book)) {
            throw new IllegalArgumentException("The shelf has no book called " + book);
        }
        if (loans.containsKey(book)) {
            throw new IllegalStateException(book + " is already on loan");
        }
        if (loansOf(member) >= MAX_LOANS) {
            throw new IllegalStateException(member + " already has " + MAX_LOANS + " books");
        }
        LocalDate due = today().plusDays(LOAN_DAYS);
        loans.put(book, new Loan(member, due));
        return due;
    }

    @Override
    public long giveBack(String book) {
        Loan loan = loans.remove(book);
        if (loan == null) {
            throw new IllegalStateException(book + " is not on loan");
        }
        long daysLate = Math.max(0, ChronoUnit.DAYS.between(loan.due(), today()));
        return daysLate * FINE_CENTS_PER_DAY;
    }

    private long loansOf(String member) {
        return loans.values().stream().filter(loan -> loan.member().equals(member)).count();
    }

    private LocalDate today() {
        return LocalDate.now(clock);
    }

    private record Loan(String member, LocalDate due) {}
}
