package dailygrind.machine;

/** Brews until the tank runs low, tries once more, then refills. */
public class Main {
    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine(new WaterTank(500));
        for (int cup = 1; cup <= 2; cup++) {
            machine.pressBrew();
            machine.finishBrew();
            System.out.println("cup " + cup + ": " + machine.status() + ", " + machine.waterMl() + " ml left");
        }
        try {
            machine.pressBrew();
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
        machine.refill();
        System.out.println("after refill: " + machine.status() + ", " + machine.waterMl() + " ml");
    }
}
