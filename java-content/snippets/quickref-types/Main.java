import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Classes, interfaces, inheritance and nested classes at a café till that prints a receipt. */
public class Main {
    private static final long LATTE_CENTS = 450;
    private static final long OAT_MILK_CENTS = 60;
    private static final long CROISSANT_CENTS = 325;
    private static final long SPECIAL_CENTS = 500;

    /** Anything the till can sell. */
    interface Item {
        String name();

        long cents();

        default String label() {
            return name() + " " + inCents();
        }

        static Item pastry(String name, long cents) {
            return new Pastry(name, cents);
        }

        private String inCents() {
            return "(" + cents() + " cents)";
        }
    }

    /** A drink. It keeps the name every drink shares; each kind of drink sets its own price. */
    abstract static class Drink implements Item {
        private final String name;

        protected Drink(String name) {
            this.name = Objects.requireNonNull(name, "name");
        }

        @Override
        public String name() {
            return name;
        }
    }

    /** A latte, with or without oat milk. It is final, so no class can extend it. */
    static final class Latte extends Drink {
        private final boolean oatMilk;

        Latte() {
            this("latte", false);
        }

        Latte(String name, boolean oatMilk) {
            super(name);
            this.oatMilk = oatMilk;
        }

        @Override
        public long cents() {
            return oatMilk ? LATTE_CENTS + OAT_MILK_CENTS : LATTE_CENTS;
        }
    }

    /** A pastry, written as a classic value class: two pastries are equal when their fields are. */
    static final class Pastry implements Item {
        private final String name;
        private final long cents;

        Pastry(String name, long cents) {
            this.name = Objects.requireNonNull(name, "name");
            this.cents = cents;
        }

        @Override
        public String name() {
            return name;
        }

        @Override
        public long cents() {
            return cents;
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof Pastry pastry
                    && name.equals(pastry.name)
                    && cents == pastry.cents;
        }

        @Override
        public int hashCode() {
            return Objects.hash(name, cents);
        }

        @Override
        public String toString() {
            return "Pastry[" + name + ", " + cents + " cents]";
        }
    }

    /** A receipt for one till. It is a static nested class, so it needs no Main object. */
    static final class Receipt {
        private final String till;
        private final List<Line> lines = new ArrayList<>();

        Receipt(String till) {
            this.till = Objects.requireNonNull(till, "till");
        }

        void add(Item item) {
            lines.add(new Line(item));
        }

        long totalCents() {
            long total = 0;
            for (Line line : lines) {
                total += line.item.cents();
            }
            return total;
        }

        void print() {
            for (Line line : lines) {
                System.out.println(line);
            }
            System.out.println(till + " total: " + totalCents() + " cents");
        }

        /** One printed line. An inner class: each Line belongs to a Receipt and reads its till. */
        private final class Line {
            private final Item item;

            private Line(Item item) {
                this.item = Objects.requireNonNull(item, "item");
            }

            @Override
            public String toString() {
                return till + ": " + item.label();
            }
        }
    }

    public static void main(String[] args) {
        Item special = new Item() {
            @Override
            public String name() {
                return "house special";
            }

            @Override
            public long cents() {
                return SPECIAL_CENTS;
            }
        };
        Receipt receipt = new Receipt("till 1");
        receipt.add(new Latte());
        receipt.add(new Latte("oat latte", true));
        receipt.add(Item.pastry("croissant", CROISSANT_CENTS));
        receipt.add(special);
        receipt.print();

        Item croissant = Item.pastry("croissant", CROISSANT_CENTS);
        Pastry sameCroissant = new Pastry("croissant", CROISSANT_CENTS);
        System.out.println("equal pastries: " + croissant.equals(sameCroissant));
        System.out.println("same hash code: " + (croissant.hashCode() == sameCroissant.hashCode()));
        System.out.println(sameCroissant);
    }
}
