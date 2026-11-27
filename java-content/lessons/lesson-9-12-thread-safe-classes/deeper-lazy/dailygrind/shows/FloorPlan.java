package dailygrind.shows;

/** The venue's floor plan, built on first use. The JVM runs Holder's initializer exactly once. */
public final class FloorPlan {
    private FloorPlan() {}

    private static final class Holder {
        private static final FloorPlan INSTANCE = new FloorPlan();
    }

    public static FloorPlan instance() {
        return Holder.INSTANCE;
    }

    public String describe() {
        return "Back room: stage at the front, 5 rows of 8";
    }
}
