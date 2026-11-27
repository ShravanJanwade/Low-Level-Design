package dailygrind.equipment;

/** A steel jug for steaming milk. Not a Machine, yet Cleanable all the same. */
public final class MilkJug implements Cleanable {
    @Override
    public String name() {
        return "Milk jug";
    }

    @Override
    public String cleaningSteps() {
        return "rinse, then sanitize";
    }
}
