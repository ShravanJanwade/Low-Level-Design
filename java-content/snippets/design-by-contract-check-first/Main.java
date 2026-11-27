public class Main {
    static final class Tab {
        private static final long LIMIT_CENTS = 1_000;
        private long owedCents;

        void chargeThenCheck(long cents) {
            owedCents += cents;
            if (owedCents > LIMIT_CENTS) {
                throw new IllegalArgumentException("over the limit");
            }
        }

        void checkThenCharge(long cents) {
            if (owedCents + cents > LIMIT_CENTS) {
                throw new IllegalArgumentException("over the limit");
            }
            owedCents += cents;
        }
    }

    public static void main(String[] args) {
        Tab late = new Tab();
        Tab fast = new Tab();
        try {
            late.chargeThenCheck(1_500);
        } catch (IllegalArgumentException e) {
            System.out.println("late refused");
        }
        try {
            fast.checkThenCharge(1_500);
        } catch (IllegalArgumentException e) {
            System.out.println("fast refused");
        }
        System.out.println("late owes " + late.owedCents + ", fast owes " + fast.owedCents);
    }
}
