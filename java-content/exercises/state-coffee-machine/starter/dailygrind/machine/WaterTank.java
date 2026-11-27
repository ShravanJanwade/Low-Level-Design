package dailygrind.machine;

/** The machine's water tank: how much is left and how much one cup takes. */
public final class WaterTank {
    public static final int CUP_ML = 250;

    private final int capacityMl;
    private int levelMl;

    /** Creates a tank that starts full. */
    public WaterTank(int capacityMl) {
        if (capacityMl < CUP_ML) {
            throw new IllegalArgumentException("the tank must hold at least one cup");
        }
        this.capacityMl = capacityMl;
        this.levelMl = capacityMl;
    }

    public boolean hasWaterForCup() {
        return levelMl >= CUP_ML;
    }

    public void drawCup() {
        if (!hasWaterForCup()) {
            throw new IllegalStateException("not enough water for a cup");
        }
        levelMl -= CUP_ML;
    }

    public void fill() {
        levelMl = capacityMl;
    }

    public int levelMl() {
        return levelMl;
    }
}
