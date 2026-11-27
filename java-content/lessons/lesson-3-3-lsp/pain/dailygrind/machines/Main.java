package dailygrind.machines;

/** The shop and the pop-up stand. It works because every caller checks which machine it holds. */
public class Main {
    public static void main(String[] args) {
        CoffeeMachine shop = new CoffeeMachine();
        CoffeeMachine popUp = new CompactMachine();

        System.out.println("shop menu: " + new MenuBoard(shop).sizes());
        System.out.println("pop-up menu: " + new MenuBoard(popUp).sizes());
        System.out.println(new OrderStation(popUp).serve(Size.LARGE));

        try {
            popUp.brew(Size.LARGE); // any code that trusts CoffeeMachine's promise
        } catch (IllegalArgumentException e) {
            System.out.println("a caller without the check: " + e.getMessage());
        }
    }
}
