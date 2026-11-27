public class Main {
    interface Cleanable {
        default String status() {
            return "needs cleaning";
        }
    }

    interface Repairable {
        default String status() {
            return "needs repair";
        }
    }

    static class Machine {
        public String status() {
            return "machine ok";
        }
    }

    static class Grinder implements Cleanable, Repairable {
        @Override
        public String status() {
            return Cleanable.super.status() + " and " + Repairable.super.status();
        }
    }

    static class EspressoMachine extends Machine implements Cleanable {
    }

    public static void main(String[] args) {
        System.out.println(new Grinder().status());
        System.out.println(new EspressoMachine().status());
    }
}
