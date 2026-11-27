package dailygrind.equipment;

import java.util.List;

/** Brews a shot, then prints the closing checklist. The espresso machine is not on it. */
public class Main {
    public static void main(String[] args) {
        EspressoMachine espresso = new EspressoMachine();
        System.out.println(espresso.brew("a double shot"));

        List<Cleanable> checklist = List.of(new MilkJug());
        for (Cleanable item : checklist) {
            System.out.println(item.name() + ": " + item.cleaningSteps());
        }
        // The change request: put the espresso machine on this checklist too.
    }
}
