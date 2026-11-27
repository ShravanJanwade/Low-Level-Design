package dailygrind.drinks;

/** Builds a drink with every option, a drink with the defaults, and one that breaks a rule. */
public class Main {
    public static void main(String[] args) {
        DrinkOrder mocha =
                DrinkOrder.builder("Mocha")
                        .size(Size.LARGE)
                        .milk(Milk.OAT)
                        .shots(2)
                        .syrup("hazelnut")
                        .extraHot()
                        .build();
        System.out.println(mocha.label());

        System.out.println(DrinkOrder.builder("Flat white").build().label());

        DrinkOrder.Builder cortado = DrinkOrder.builder("Cortado").shots(3).size(Size.SMALL);
        try {
            cortado.build();
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
