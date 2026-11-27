public class Main {
    interface Drink {
        long priceCents();

        String description();
    }

    static final class Espresso implements Drink {
        public long priceCents() {
            return 300;
        }

        public String description() {
            return "espresso";
        }
    }

    static final class ExtraShot implements Drink {
        private final Drink inner;

        ExtraShot(Drink inner) {
            this.inner = inner;
        }

        public long priceCents() {
            return inner.priceCents() + 75;
        }

        public String description() {
            return inner.description() + " + shot";
        }
    }

    static final class HalfPrice implements Drink {
        private final Drink inner;

        HalfPrice(Drink inner) {
            this.inner = inner;
        }

        public long priceCents() {
            return inner.priceCents() / 2;
        }

        public String description() {
            return inner.description() + " (half)";
        }
    }

    public static void main(String[] args) {
        Drink a = new ExtraShot(new HalfPrice(new Espresso()));
        Drink b = new HalfPrice(new ExtraShot(new Espresso()));
        System.out.println(a.description() + ": " + a.priceCents());
        System.out.println(b.description() + ": " + b.priceCents());
    }
}
