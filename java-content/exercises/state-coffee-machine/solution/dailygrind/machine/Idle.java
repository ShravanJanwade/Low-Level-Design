package dailygrind.machine;

/** Ready for the next cup. */
public final class Idle implements MachineState {
    @Override
    public String name() {
        return "idle";
    }

    @Override
    public MachineState pressBrew(WaterTank tank) {
        tank.drawCup();
        return new Brewing();
    }

    @Override
    public MachineState refill(WaterTank tank) {
        tank.fill();
        return this;
    }
}
