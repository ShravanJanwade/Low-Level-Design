public class Main {
    static final class Cup {
        static int made;
        private int refills;

        Cup() {
            made++;
        }

        void refill() {
            refills++;
        }

        int refills() {
            return refills;
        }
    }

    public static void main(String[] args) {
        Cup a = new Cup();
        Cup b = new Cup();
        a.refill();
        a.refill();
        b.refill();
        System.out.println(Cup.made + " " + a.refills() + " " + b.refills());
    }
}
