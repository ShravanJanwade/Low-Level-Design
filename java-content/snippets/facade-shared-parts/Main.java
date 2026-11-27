public class Main {
    static final class Boiler {
        private boolean hot;

        String heat() {
            hot = true;
            return "water at 93 C";
        }

        boolean isHot() {
            return hot;
        }
    }

    static final class Pump {
        private final Boiler boiler;

        Pump(Boiler boiler) {
            this.boiler = boiler;
        }

        String pullShot() {
            if (!boiler.isHot()) {
                throw new IllegalStateException("boiler is cold");
            }
            return "30 ml shot";
        }
    }

    static final class CoffeeMachine {
        private final Boiler boiler;
        private final Pump pump;

        CoffeeMachine(Boiler boiler, Pump pump) {
            this.boiler = boiler;
            this.pump = pump;
        }

        String espresso() {
            return "espresso: " + boiler.heat() + ", " + pump.pullShot();
        }
    }

    public static void main(String[] args) {
        Boiler boiler = new Boiler();
        Pump pump = new Pump(boiler);
        CoffeeMachine machine = new CoffeeMachine(boiler, pump);

        System.out.println(shot(pump));
        System.out.println(machine.espresso());
        System.out.println(shot(pump));
    }

    static String shot(Pump pump) {
        try {
            return pump.pullShot();
        } catch (IllegalStateException e) {
            return "error: " + e.getMessage();
        }
    }
}
