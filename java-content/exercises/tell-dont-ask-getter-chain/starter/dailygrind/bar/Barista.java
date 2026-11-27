package dailygrind.bar;

/** Makes espresso drinks, reaching through the machine to its grinder, hopper and counter. */
public class Barista {
    private static final int GRAMS_PER_SHOT = 18;

    public void makeEspresso(EspressoMachine machine) {
        pullShot(machine);
    }

    public void makeDoppio(EspressoMachine machine) {
        pullShot(machine);
        pullShot(machine);
    }

    private void pullShot(EspressoMachine machine) {
        BeanHopper hopper = machine.getGrinder().getHopper();
        if (hopper.getGrams() < GRAMS_PER_SHOT) {
            throw new IllegalStateException("Refill the beans before pulling a shot");
        }
        hopper.setGrams(hopper.getGrams() - GRAMS_PER_SHOT);
        machine.getCounter().setShots(machine.getCounter().getShots() + 1);
    }
}
