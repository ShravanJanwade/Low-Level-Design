package dailygrind.orders;

import java.util.Objects;

/** Takes orders at the counter. It depends on the one role it uses. */
public class Till {
    private final OrderIntake intake;

    public Till(OrderIntake intake) {
        this.intake = Objects.requireNonNull(intake, "intake");
    }

    public void order(String drink, long priceCents) {
        intake.place(drink, priceCents);
    }
}
