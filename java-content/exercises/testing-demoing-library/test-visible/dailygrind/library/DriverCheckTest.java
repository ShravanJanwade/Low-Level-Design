package dailygrind.library;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.lang.reflect.InvocationTargetException;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Runs your driver, Main, and reads what it prints. */
@DisplayName("Checking your driver")
class DriverCheckTest {
    private static final int MIN_LINES = 5;

    /** Runs Main.main and returns everything it printed. */
    static String runYourDriver() {
        PrintStream original = System.out;
        ByteArrayOutputStream printed = new ByteArrayOutputStream();
        try (PrintStream capture = new PrintStream(printed, true, StandardCharsets.UTF_8)) {
            System.setOut(capture);
            Main.class.getMethod("main", String[].class).invoke(null, (Object) new String[0]);
        } catch (InvocationTargetException e) {
            fail("Your driver threw " + e.getCause(), e.getCause());
        } catch (ReflectiveOperationException e) {
            fail("Main needs a public static void main(String[] args) method");
        } finally {
            System.setOut(original);
        }
        return printed.toString(StandardCharsets.UTF_8);
    }

    @Test
    @DisplayName("your driver runs and prints at least five lines")
    void printsAStory() {
        long lines = runYourDriver().lines().filter(line -> !line.isBlank()).count();

        assertTrue(
                lines >= MIN_LINES,
                "Your driver printed "
                        + lines
                        + " lines. Print at least "
                        + MIN_LINES
                        + ", one for each step of the story");
    }

    @Test
    @DisplayName("your driver prints the same thing every time it runs")
    void sameEveryRun() {
        String first = runYourDriver();
        String second = runYourDriver();

        assertEquals(
                first,
                second,
                "Run twice, your driver printed different things. Open a fresh library on a FakeClock"
                        + " inside main, and print in a fixed order");
    }
}
