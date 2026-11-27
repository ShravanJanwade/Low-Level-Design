import java.util.List;

/** Switch expressions, patterns, loops and exceptions at the order counter. */
public class Main {
    private static final long MEDIUM_EXTRA_CENTS = 50;
    private static final long LARGE_EXTRA_CENTS = 90;
    private static final long MILK_DRINK_CENTS = 450;
    private static final long PLAIN_DRINK_CENTS = 300;
    private static final long BIG_ORDER_CENTS = 10_000;
    private static final String MAIN_SUPPLIER = "Hill Roasters";
    private static final String MENU = """
            latte
            flat white
            espresso
            tea
            """;

    /** Cup sizes. */
    enum Size { SMALL, MEDIUM, LARGE }

    /** One drink on an order. */
    record Drink(String name, Size size) {}

    /** The drink has run out. Unchecked: it breaks a rule, and callers need no throws clause. */
    static final class SoldOutException extends RuntimeException {
        SoldOutException(String drink) {
            super(drink + " is sold out");
        }
    }

    /** The supplier did not answer. Checked: every caller must catch it or declare it. */
    static final class SupplierDownException extends Exception {
        SupplierDownException(String supplier) {
            super(supplier + " did not answer");
        }
    }

    /** A till shift that must always be closed, so it is AutoCloseable. */
    static final class Shift implements AutoCloseable {
        private final String name;

        Shift(String name) {
            this.name = name;
            System.out.println(name + " shift opened");
        }

        long sell(Drink drink) {
            return priceCents(drink);
        }

        @Override
        public void close() {
            System.out.println(name + " shift closed");
        }
    }

    static long extraCents(Size size) {
        return switch (size) {
            case SMALL -> 0;
            case MEDIUM -> MEDIUM_EXTRA_CENTS;
            case LARGE -> LARGE_EXTRA_CENTS;
        };
    }

    static long baseCents(String drink) {
        return switch (drink) {
            case "latte", "flat white" -> MILK_DRINK_CENTS;
            case "espresso", "tea" -> PLAIN_DRINK_CENTS;
            default -> throw new SoldOutException(drink);
        };
    }

    static long priceCents(Drink drink) {
        return baseCents(drink.name()) + extraCents(drink.size());
    }

    static String describe(Object item) {
        if (item instanceof Drink drink && drink.size() == Size.LARGE) {
            return "a large " + drink.name();
        }
        if (item instanceof Drink drink) {
            return "a " + drink.name();
        }
        return "not a drink: " + item;
    }

    static String reorder(String supplier) throws SupplierDownException {
        if (!supplier.equals(MAIN_SUPPLIER)) {
            throw new SupplierDownException(supplier);
        }
        return "beans ordered from " + supplier;
    }

    public static void main(String[] args) {
        System.out.print(MENU);
        List<Drink> order = List.of(new Drink("latte", Size.LARGE), new Drink("tea", Size.SMALL));
        var receipt = new StringBuilder();
        long total = 0;
        for (Drink drink : order) {
            receipt.append(describe(drink)).append(", ");
            total += priceCents(drink);
        }
        System.out.println(receipt + "total " + total + " cents");
        System.out.println("big order: " + (total >= BIG_ORDER_CENTS) + "; " + describe("a muffin"));

        try (Shift shift = new Shift("morning")) {
            System.out.println(shift.sell(new Drink("mocha", Size.SMALL)));
        } catch (SoldOutException e) {
            System.out.println("sorry: " + e.getMessage());
        } finally {
            System.out.println("till drawer locked");
        }

        try {
            System.out.println(reorder(MAIN_SUPPLIER));
            System.out.println(reorder("Valley Beans"));
        } catch (SupplierDownException e) {
            System.out.println("try later: " + e.getMessage());
        }

        try {
            System.out.println(extraCents(Size.valueOf("HUGE")));
        } catch (IllegalArgumentException | IllegalStateException e) {
            System.out.println("bad request: " + e.getMessage());
        }
    }
}
