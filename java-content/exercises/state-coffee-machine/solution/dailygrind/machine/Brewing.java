package dailygrind.machine;

/** A cup is being made. */
public final class Brewing implements MachineState {
    @Override
    public String name() {
        return "brewing";
    }

    @Override
    public MachineState finishBrew(WaterTank tank) {
        return tank.hasWaterForCup() ? new Idle() : new OutOfWater();
    }
}
