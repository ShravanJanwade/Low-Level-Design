package dailygrind.library;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.lang.reflect.InvocationTargetException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Watches your driver use the library: a refusal, an on-time return and a late one. */
@DisplayName("Your driver tells the whole story")
class DriverStoryTest {
    /** The real library, wrapped so the check can see what the driver did with it. */
    private static final class Watched implements Library {
        private final Library real;
        private final List<String> seen;

        Watched(Library real, List<String> seen) {
            this.real = real;
            this.seen = seen;
        }

        @Override
        public LocalDate borrow(String member, String book) {
            try {
                LocalDate due = real.borrow(member, book);
                seen.add("lent");
                return due;
            } catch (IllegalStateException e) {
                seen.add("refused");
                throw e;
            }
        }

        @Override
        public long giveBack(String book) {
            long fine = real.giveBack(book);
            seen.add(fine == 0 ? "on time" : "late");
            return fine;
        }
    }

    private static List<String> watchYourDriver() {
        List<String> seen = new ArrayList<>();
        Libraries.checkWith((clock, shelf) -> new Watched(new StandardLibrary(clock, shelf), seen));
        PrintStream original = System.out;
        ByteArrayOutputStream ignored = new ByteArrayOutputStream();
        try (PrintStream quiet = new PrintStream(ignored, true, StandardCharsets.UTF_8)) {
            System.setOut(quiet);
            Main.class.getMethod("main", String[].class).invoke(null, (Object) new String[0]);
        } catch (InvocationTargetException e) {
            fail("Your driver threw " + e.getCause() + ". Catch the refusal and print it", e.getCause());
        } catch (ReflectiveOperationException e) {
            fail("Main needs a public static void main(String[] args) method");
        } finally {
            System.setOut(original);
            Libraries.checkWith(StandardLibrary::new);
        }
        return seen;
    }

    @Test
    @DisplayName("your driver shows a borrow being refused")
    void showsARefusal() {
        List<String> seen = watchYourDriver();

        assertTrue(
                seen.contains("refused"),
                "Your driver never had a borrow refused. Show a book already on loan, say. Saw: " + seen);
    }

    @Test
    @DisplayName("your driver shows a book coming back on time, with no fine")
    void showsAnOnTimeReturn() {
        List<String> seen = watchYourDriver();

        assertTrue(seen.contains("on time"), "Your driver never returned a book on time. Saw: " + seen);
    }

    @Test
    @DisplayName("your driver shows a late return and its fine")
    void showsALateReturn() {
        List<String> seen = watchYourDriver();

        assertTrue(
                seen.contains("late"),
                "Your driver never returned a book late. Move the FakeClock past a due date. Saw: " + seen);
    }
}
