public class Main {
    static class Cup {
        static int made = 0;
        int refills = 0;

        Cup() {
            made++;
        }

        void refill() {
            refills++;
        }
    }

    public static void main(String[] args) {
        Cup first = new Cup();
        Cup second = new Cup();
        first.refill();
        first.refill();
        second.refill();
        System.out.println(Cup.made);
        System.out.println(first.refills);
        System.out.println(second.refills);
    }
}
