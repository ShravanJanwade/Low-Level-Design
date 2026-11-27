package dailygrind.machine;

/** One mode of the coffee machine. Each mode overrides only the buttons it accepts. */
public interface MachineState {
    /** The word the machine's display shows in this mode, such as "idle". */
    String name();

    /** The brew button. Returns the mode the machine is in afterwards. */
    default MachineState pressBrew(WaterTank tank) {
        throw rejected("press brew");
    }

    /** The cup is done. Returns the mode the machine is in afterwards. */
    default MachineState finishBrew(WaterTank tank) {
        throw rejected("finish a brew");
    }

    /** Someone fills the water tank. Returns the mode the machine is in afterwards. */
    default MachineState refill(WaterTank tank) {
        throw rejected("refill");
    }

    private IllegalStateException rejected(String request) {
        return new IllegalStateException("Cannot " + request + " while the machine is " + name());
    }
}
