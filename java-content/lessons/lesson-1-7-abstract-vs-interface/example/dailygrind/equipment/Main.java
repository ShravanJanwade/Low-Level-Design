package dailygrind.equipment;

import java.util.List;

/** Brews a shot, then prints the closing checklist: a machine, a jug and the counter. */
public class Main {
    public static void main(String[] args) {
        EspressoMachine espresso = new EspressoMachine();
        System.out.println(espresso.brew("a double shot"));

        List<Cleanable> checklist =
                List.of(espresso, new MilkJug(), Cleanable.of("Counter", "wipe down with sanitizer"));
        for (Cleanable item : checklist) {
            System.out.println(item.checklistLine());
        }
    }
}
