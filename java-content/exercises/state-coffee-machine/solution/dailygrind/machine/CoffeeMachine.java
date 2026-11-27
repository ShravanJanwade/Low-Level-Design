package dailygrind.machine;

import java.util.Objects;

/** Daily Grind's self-serve coffee machine. Each button goes to the current mode, which picks the next. */
public final class CoffeeMachine {
    private final WaterTank tank;
    private MachineState state = new Idle();

    public CoffeeMachine(WaterTank tank) {
        this.tank = Objects.requireNonNull(tank, "tank");
    }

    public void pressBrew() {
        state = state.pressBrew(tank);
    }

    public void finishBrew() {
        state = state.finishBrew(tank);
    }

    public void refill() {
        state = state.refill(tank);
    }

    public String status() {
        return state.name();
    }

    public int waterMl() {
        return tank.levelMl();
    }
}
