package dailygrind.machines;

import java.util.List;

/** The shop and the pop-up stand, served by the same code: no caller asks which machine it holds. */
public class Main {
    public static void main(String[] args) {
        List<CoffeeMachine> machines = List.of(new ShopMachine(), new CompactMachine());

        for (CoffeeMachine machine : machines) {
            System.out.println("menu: " + new MenuBoard(machine).sizes());
            System.out.println(new OrderStation(machine).serve(Size.LARGE));
        }
    }
}
