package dailygrind.library;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.BiFunction;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

/** Crash-tests your tests: each broken library must make at least one of them fail. */
@DisplayName("Your tests catch broken libraries")
class MutationCheckTest {
    /** The one rule a broken library gets wrong. */
    private enum Bug {
        LENDS_TWICE,
        FOURTH_BOOK,
        DUE_A_DAY_EARLY,
        FINE_ON_DUE_DAY,
        FINE_A_DAY_SHORT,
        TAKES_BACK_ANYTHING
    }

    /** The library's rules written again, with exactly one of them broken. */
    private static final class BrokenLibrary implements Library {
        private final Clock clock;
        private final Set<String> shelf;
        private final Bug bug;
        private final Map<String, String> borrower = new HashMap<>();
        private final Map<String, LocalDate> due = new HashMap<>();

        BrokenLibrary(Clock clock, Set<String> shelf, Bug bug) {
            this.clock = clock;
            this.shelf = Set.copyOf(shelf);
            this.bug = bug;
        }

        @Override
        public LocalDate borrow(String member, String book) {
            if (!shelf.contains(book)) {
                throw new IllegalArgumentException("The shelf has no book called " + book);
            }
            if (borrower.containsKey(book) && bug != Bug.LENDS_TWICE) {
                throw new IllegalStateException(book + " is already on loan");
            }
            int limit = bug == Bug.FOURTH_BOOK ? 4 : 3;
            if (borrower.values().stream().filter(member::equals).count() >= limit) {
                throw new IllegalStateException(member + " already has " + limit + " books");
            }
            int days = bug == Bug.DUE_A_DAY_EARLY ? 13 : 14;
            LocalDate dueDate = LocalDate.now(clock).plusDays(days);
            borrower.put(book, member);
            due.put(book, dueDate);
            return dueDate;
        }

        @Override
        public long giveBack(String book) {
            borrower.remove(book);
            LocalDate dueDate = due.remove(book);
            if (dueDate == null) {
                if (bug == Bug.TAKES_BACK_ANYTHING) {
                    return 0;
                }
                throw new IllegalStateException(book + " is not on loan");
            }
            long daysLate = ChronoUnit.DAYS.between(dueDate, LocalDate.now(clock));
            if (bug == Bug.FINE_ON_DUE_DAY && daysLate >= 0) {
                daysLate++;
            }
            if (bug == Bug.FINE_A_DAY_SHORT) {
                daysLate--;
            }
            return Math.max(0, daysLate) * 10;
        }
    }

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.library.LibraryTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named LibraryTest");
        }
    }

    private static TestExecutionSummary runYourTestsAgainst(
            BiFunction<Clock, Set<String>, Library> opener) {
        Class<?> tests = yourTests();
        Libraries.checkWith(opener);
        try {
            LauncherDiscoveryRequest request =
                    LauncherDiscoveryRequestBuilder.request().selectors(selectClass(tests)).build();
            SummaryGeneratingListener listener = new SummaryGeneratingListener();
            LauncherFactory.create().execute(request, listener);
            return listener.getSummary();
        } finally {
            Libraries.checkWith(StandardLibrary::new);
        }
    }

    private static void assertCaught(Bug bug, String whatItDoes) {
        TestExecutionSummary real = runYourTestsAgainst(StandardLibrary::new);
        assertTrue(real.getTestsFoundCount() > 0, "Write your tests in LibraryTest");
        assertEquals(
                0,
                real.getTotalFailureCount(),
                "First make every one of your tests pass against the real library");
        long failed =
                runYourTestsAgainst((clock, shelf) -> new BrokenLibrary(clock, shelf, bug))
                        .getTotalFailureCount();
        assertTrue(
                failed > 0,
                "All your tests passed against a library that " + whatItDoes + ". Add a test for it.");
    }

    @Test
    @DisplayName("your tests catch a library that lends a book already on loan")
    void lendsTwice() {
        assertCaught(Bug.LENDS_TWICE, "lends a book that is already on loan");
    }

    @Test
    @DisplayName("your tests catch a library that lets a member borrow a fourth book")
    void fourthBook() {
        assertCaught(Bug.FOURTH_BOOK, "lets a member borrow a fourth book");
    }

    @Test
    @DisplayName("your tests catch a library that makes books due after 13 days")
    void dueADayEarly() {
        assertCaught(Bug.DUE_A_DAY_EARLY, "makes books due 13 days after they are borrowed");
    }

    @Test
    @DisplayName("your tests catch a library that fines a book returned on its due date")
    void fineOnDueDay() {
        assertCaught(Bug.FINE_ON_DUE_DAY, "charges a fine for a book returned on its due date");
    }

    @Test
    @DisplayName("your tests catch a library that charges one day too few")
    void fineADayShort() {
        assertCaught(Bug.FINE_A_DAY_SHORT, "charges for one day fewer than the book was late");
    }

    @Test
    @DisplayName("your tests catch a library that takes back a book that was never lent")
    void takesBackAnything() {
        assertCaught(Bug.TAKES_BACK_ANYTHING, "accepts a book that is not on loan");
    }
}
