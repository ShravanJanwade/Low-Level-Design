public class Main {
    /** One barista shift. Pay and the rota report both use the same helper. */
    static final class Shift {
        private final int minutes;

        Shift(int minutes) {
            this.minutes = minutes;
        }

        /** The accountant just changed this to pay whole quarter hours, rounded up. */
        private int countedMinutes() {
            return (minutes + 14) / 15 * 15;
        }

        long payCents(long centsPerHour) {
            return countedMinutes() * centsPerHour / 60;
        }

        String rotaLine() {
            return "worked " + countedMinutes() + " min";
        }
    }

    public static void main(String[] args) {
        Shift shift = new Shift(250);
        System.out.println(shift.payCents(1200));
        System.out.println(shift.rotaLine());
    }
}
