package dailygrind.machine;

import java.util.Objects;

/** Daily Grind's self-serve coffee machine. Every button switches on the status. */
public final class CoffeeMachine {
    private enum Status {
        IDLE,
        BREWING,
        OUT_OF_WATER
    }

    private final WaterTank tank;
    private Status status = Status.IDLE;

    public CoffeeMachine(WaterTank tank) {
        this.tank = Objects.requireNonNull(tank, "tank");
    }

    public void pressBrew() {
        switch (status) {
            case IDLE -> {
                tank.drawCup();
                status = Status.BREWING;
            }
            default -> throw rejected("press brew");
        }
    }

    public void finishBrew() {
        switch (status) {
            case BREWING -> status = tank.hasWaterForCup() ? Status.IDLE : Status.OUT_OF_WATER;
            default -> throw rejected("finish a brew");
        }
    }

    public void refill() {
        switch (status) {
            case IDLE, OUT_OF_WATER -> {
                tank.fill();
                status = Status.IDLE;
            }
            default -> throw rejected("refill");
        }
    }

    public String status() {
        return switch (status) {
            case IDLE -> "idle";
            case BREWING -> "brewing";
            case OUT_OF_WATER -> "out of water";
        };
    }

    public int waterMl() {
        return tank.levelMl();
    }

    private IllegalStateException rejected(String request) {
        return new IllegalStateException("Cannot " + request + " while the machine is " + status());
    }
}
