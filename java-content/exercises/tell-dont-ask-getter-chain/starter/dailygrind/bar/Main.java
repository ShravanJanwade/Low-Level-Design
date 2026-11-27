package dailygrind.bar;

/** A morning at the bar: one espresso and one doppio from a machine with 100 grams of beans. */
public class Main {
    public static void main(String[] args) {
        EspressoMachine machine = new EspressoMachine(100);
        Barista barista = new Barista();
        barista.makeEspresso(machine);
        barista.makeDoppio(machine);
        System.out.println("shots: " + machine.shotsPulled() + ", beans left: " + machine.beanGramsLeft() + " g");
    }
}
