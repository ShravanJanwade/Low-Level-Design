package dailygrind.shifts;

import java.util.List;

/** Builds the morning shift from the diagram and puts each relationship to work. */
public class Main {
    public static void main(String[] args) {
        Barista ana = new Barista("Ana");
        Barista ben = new Barista("Ben");
        Shift morning = new Shift(new Manager("Maya"), List.of(ana, ben));
        morning.addTask("Descale the espresso machine");
        morning.addTask("Restock oat milk");

        System.out.println("Manager: " + morning.managerName());
        System.out.println("Baristas: " + morning.baristaCount() + ", tasks: " + morning.taskCount());
        System.out.println(ana.grindFor("latte", new Grinder("G-7")));
    }
}
