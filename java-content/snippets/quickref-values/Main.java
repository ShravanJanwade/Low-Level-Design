import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Random;

/** Time, numbers and text: the small value features behind the app's café code. */
public class Main {
    private static final long CENTS_PER_DOLLAR = 100;
    private static final long LATTE_CENTS = 450;
    private static final long BEANS_CENTS = 2_400;
    private static final Duration BREW_TIME = Duration.ofMinutes(4);
    private static final LocalTime OPENING = LocalTime.of(7, 0);
    private static final long SEED = 42;
    private static final int BUCKETS = 10;
    private static final int RULE_WIDTH = 28;

    static String dollars(long cents) {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }

    static String cleanName(String raw) {
        String name = raw.strip();
        if (name.isBlank()) {
            throw new IllegalArgumentException("A name is required");
        }
        return name;
    }

    static void time() {
        Clock morning = Clock.fixed(Instant.parse("2026-11-23T08:00:00Z"), ZoneOffset.UTC);
        Instant ready = morning.instant().plus(BREW_TIME);
        LocalDate today = LocalDate.now(morning);
        boolean open = LocalTime.now(morning).isAfter(OPENING);
        System.out.println(today + ", open: " + open + ", latte ready at " + ready);
    }

    static void numbers() {
        long total = Math.addExact(LATTE_CENTS, BEANS_CENTS);
        System.out.println("total: " + dollars(total));
        try {
            Math.addExact(Long.MAX_VALUE, LATTE_CENTS);
        } catch (ArithmeticException e) {
            System.out.println("overflow caught: " + e.getMessage());
        }
        int hash = "Maya Chen".hashCode();
        int bucket = Math.floorMod(hash, BUCKETS);
        System.out.println("% gives " + hash % BUCKETS + ", floorMod gives " + bucket);
        Random random = new Random(SEED);
        int first = random.nextInt(BUCKETS);
        int second = random.nextInt(BUCKETS);
        System.out.println("seeded draws, the same on every run: " + first + ", " + second);
    }

    static void text() {
        String drinks = String.join(", ", List.of("latte", "mocha", "tea"));
        String rule = "-".repeat(RULE_WIDTH);
        StringBuilder receipt = new StringBuilder();
        receipt.append(cleanName("  Maya Chen  ")).append(": ").append(drinks);
        System.out.println(rule);
        System.out.println(receipt);
        System.out.println(rule);
        try {
            cleanName("   ");
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        time();
        numbers();
        text();
    }
}
