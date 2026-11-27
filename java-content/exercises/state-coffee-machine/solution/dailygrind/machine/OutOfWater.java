package dailygrind.machine;

/** Too little water for a cup. Only a refill helps. */
public final class OutOfWater implements MachineState {
    @Override
    public String name() {
        return "out of water";
    }

    @Override
    public MachineState refill(WaterTank tank) {
        tank.fill();
        return new Idle();
    }
}
