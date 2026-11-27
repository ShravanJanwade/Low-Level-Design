package dailygrind.equipment;

/** A steel jug for steaming milk. */
public class MilkJug extends Cleanable {
    public MilkJug() {
        super("Milk jug");
    }

    @Override
    public String cleaningSteps() {
        return "rinse, then sanitize";
    }
}
