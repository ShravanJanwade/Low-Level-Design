package dailygrind.bar;

/** Makes espresso drinks by telling the machine to pull shots. */
public final class Barista {
    public void makeEspresso(EspressoMachine machine) {
        machine.pullShot();
    }

    public void makeDoppio(EspressoMachine machine) {
        machine.pullShot();
        machine.pullShot();
    }
}
