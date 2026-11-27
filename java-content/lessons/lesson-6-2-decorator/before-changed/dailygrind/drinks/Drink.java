package dailygrind.drinks;

import java.util.Objects;

/** A drink with every add-on the café sells as a field of its own. */
public final class Drink {
    private static final long OAT_MILK_CENTS = 60;
    private static final long SYRUP_PUMP_CENTS = 50;
    private static final long WHIPPED_CREAM_CENTS = 40;
    private static final long CARAMEL_DRIZZLE_CENTS = 50;

    private final String name;
    private final long baseCents;
    private final boolean oatMilk;
    private final int syrupPumps;
    private final boolean whippedCream;
    private final boolean caramelDrizzle;

    public Drink(
            String name,
            long baseCents,
            boolean oatMilk,
            int syrupPumps,
            boolean whippedCream,
            boolean caramelDrizzle) {
        this.name = Objects.requireNonNull(name, "name");
        this.baseCents = baseCents;
        this.oatMilk = oatMilk;
        this.syrupPumps = syrupPumps;
        this.whippedCream = whippedCream;
        this.caramelDrizzle = caramelDrizzle;
    }

    public long priceCents() {
        long total = baseCents;
        if (oatMilk) {
            total += OAT_MILK_CENTS;
        }
        total += syrupPumps * SYRUP_PUMP_CENTS;
        if (whippedCream) {
            total += WHIPPED_CREAM_CENTS;
        }
        if (caramelDrizzle) {
            total += CARAMEL_DRIZZLE_CENTS;
        }
        return total;
    }

    public String description() {
        StringBuilder text = new StringBuilder(name);
        if (oatMilk) {
            text.append(", oat milk");
        }
        for (int pump = 0; pump < syrupPumps; pump++) {
            text.append(", vanilla syrup");
        }
        if (whippedCream) {
            text.append(", whipped cream");
        }
        if (caramelDrizzle) {
            text.append(", caramel drizzle");
        }
        return text.toString();
    }
}
